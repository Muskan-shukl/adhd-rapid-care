const Course = require("../models/Course");
const CourseModule = require("../models/CourseModule");
const CourseQuestion = require("../models/CourseQuestion");
const CourseSubscription = require("../models/CourseSubscription");
const CourseCertificate  = require("../models/CourseCertificate")
const { Types } = require('mongoose');


async function getCourseSubscription(
  userId,
  courseId,
  moduleIds = [],
  opts = {}
) {
  const {
    createIfMissing = true,
    ensureFirstLive = true,
    populate = false,
    lean = true,
    session
  } = opts;

  // Validate ObjectIds early
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(courseId)) {
    const err = new Error('Invalid userId or courseId');
    err.status = 400;
    throw err;
  }

  const filter = { userId, courseId };

  // Helper: initial progress from moduleIds (unique, casted)
  const buildProgressFromModules = () => {
    const uniqueIds = [...new Set((moduleIds || []).map(String))].map(
      id => new Types.ObjectId(id)
    );
    return uniqueIds.map((id, idx) => ({
      moduleId: id,
      status: ensureFirstLive && idx === 0 ? 'live' : 'locked',
      openedAt: ensureFirstLive && idx === 0 ? new Date() : undefined,
      startedAt: undefined,
      completedAt: undefined
    }));
  };

  // 1) Try to find existing (do NOT modify if found)
  let query = CourseSubscription.findOne(filter);
  if (session) query = query.session(session);

  if (populate) {
    query = query
      .populate({ path: 'userId', select: 'name email' })
      .populate({ path: 'courseId', select: 'title overview description' })
      .populate({ path: 'progress.moduleId', select: 'title duration description content' });
  } else {
    // minimal populate for progress & course if you still want some context
    // (remove if you truly want none)
    query = query
      .populate({ path: 'progress.moduleId', select: 'title duration description content' })
      .populate({ path: 'courseId', select: 'title overview description' });
  }

  if (lean) query = query.lean(); // return plain object if found

  const existing = await query;
  if (existing) return existing; // <-- do not append/alter; just return

  // 2) Not found → create only if allowed
  if (!createIfMissing) return null;

  const docData = {
    userId: new Types.ObjectId(userId),
    courseId: new Types.ObjectId(courseId),
    assignOn: new Date(),
    progress: moduleIds && moduleIds.length ? buildProgressFromModules() : [],
    isCompleted: false
  };

  // Use create([],{session}) to support transactions
  const createdArr = await CourseSubscription.create([docData]);
  let created = createdArr[0];

  // Populate after create if requested (and keep hydration for populate)
  if (populate) {
    created = await created
      .populate([{ path: 'userId', select: 'name email' },
                 { path: 'courseId', select: 'title overview description' },
                 { path: 'progress.moduleId', select: 'title duration' }])
      .execPopulate?.() || created;
  } else {
    created = await created
      .populate([{ path: 'progress.moduleId', select: 'title duration' },
                 { path: 'courseId', select: 'title overview description' }])
      .execPopulate?.() || created;
  }

  return lean && typeof created.toObject === 'function'
    ? created.toObject()
    : created;
}



exports.isNurseCertified=async(userId)=>{
  try{
    let doc = await CourseCertificate.findOne({userId})
    if(doc){
      return true
    }
    return false
  }catch(err){
    console.log("Error in chekkin is nurse certificed")
  }
} 


exports.getNurseCourseInfo = async (userId) => {
  try {
    const courseInfo = await CourseSubscription.findOne({ userId });
    if (!courseInfo) {
      console.warn(`No course subscription found for userId: ${userId}`);
      return null;
    }
    return courseInfo;
  } catch (err) {
    console.error("Error in checking if nurse is certified:", err);
    throw err;
  }
};


const createCertificate = async (userId) => {
  try {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid userId or courseId');
    }
    const {courseId} = await  CourseSubscription.findOne({userId})
    
    const doc =await CourseCertificate.create({
      userId: new Types.ObjectId(userId),
      courseId: new Types.ObjectId(courseId)
    });

    return doc;
  } catch (err) {
    console.error('Error creating certificate:', err.message);
    return false;
  }
};


exports.getCertificate = async (req, res) => {
  try {
    const userId = req.user?._id;
    const latestOnly = String(req.query.latest || '').trim() === '1';
    if (!Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }

    // Base query: user’s certificates, newest first
    const baseQuery = CourseCertificate.find({ userId })
      .populate({
        path: 'userId',
        select: 'name email role profileImage timezone',
      })
      .populate({
        path: 'courseId',
        select: 'title code duration isCompleted', // modules will come from CourseModule collection
      })
      .sort({ createdAt: -1 });

    // Fetch documents
    let certs = latestOnly
      ? await baseQuery.limit(1).lean()
      : await baseQuery.lean();

    if (!certs || certs.length === 0) {
      return res.status(404).json({ error: latestOnly ? 'No certificate found' : 'No certificates found' });
    }

    // Collect all courseIds we need modules for
    const courseIds = certs
      .map(c => c.courseId && c.courseId._id)
      .filter(Boolean)
      .map(id => id.toString());

    // If there are courseIds, fetch all modules in one go
    let modulesByCourseId = {};
    if (courseIds.length > 0) {
      const modules = await CourseModule.find({ courseId: { $in: courseIds } })
        .select('_id title alias duration   createdAt courseId')
        .sort({ createdAt: 1 })
        .lean();

      // Group modules by courseId
      modulesByCourseId = modules.reduce((acc, m) => {
        const key = m.courseId?.toString();
        if (!key) return acc;
        (acc[key] = acc[key] || []).push(m);
        return acc;
      }, {});
    }

    // Attach modules array to each certificate
    const enriched = certs.map(c => {
      const key = c.courseId?._id?.toString();
      return {
        ...c,
        modules: modulesByCourseId[key] || [], // attach here
      };
    });

    // If latestOnly, return single object; else array
    return res.json(latestOnly ? enriched[0] : enriched);
  } catch (err) {
    console.error('Get certificates by userId failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};


const sendErr = (res, code, message) =>
  res.status(code).json({ success: false, message });

exports.activateModule = async (req, res) => {
  try {
    const { moduleId } = req.params
    const userId = req.user?._id;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      return status(400).json(res, 400, 'Invalid userId');
    }
    if (moduleId && !Types.ObjectId.isValid(moduleId)) {
      return sendErr(res, 400, 'Invalid moduleId');
    }

    const sub = await CourseSubscription.findOne({ userId });

    if (!sub) return sendErr(res, 404, 'Course subscription not found');

    if (!Array.isArray(sub.progress) || sub.progress.length === 0) {
      return sendErr(res, 409, 'No progress found for this subscription');
    }


    sub.progress.forEach(p => {
      if (p.status === 'available') p.status = 'live';
    });


    await sub.save();

    return res.json({
      success: true,
      data: {
        progress: sub.progress,
        isCompleted: sub.isCompleted,
        certificateId: sub.CertificateId || null,
      },
    });
  } catch (e) {
    return sendErr(res, 400, e.message);
  }
};








async function completeCurrentAndGoNext(userId,moduleId) {
  if (!Types.ObjectId.isValid(userId)) {
    const err = new Error('Invalid userId');
    err.status = 400;
    throw err;
  }

  if (!Types.ObjectId.isValid(moduleId)) {
    const err = new Error('Invalid Module Id');
    err.status = 400;
    throw err;
  }

  // Load the user's subscription (adjust filter if user can have multiple subs)
  let sub = await CourseSubscription.findOne({ userId });
 
  if (!Array.isArray(sub.progress) || sub.progress.length === 0) {
    const err = new Error('No progress found for this course subscription');
    err.status = 409;
    throw err;
  }

  //check is module is live
  let currentIdx = sub.progress.findIndex(p => p.moduleId.equals(moduleId));

  if(sub.progress[currentIdx].status !== 'live'){
    return {
      success: false,
      message: "This module is either already completed or not live yet."
    };
  }
  const now = new Date();

  // Find live  index
  if (currentIdx < sub.progress.length) {
    if(currentIdx === sub.progress.length-1 ){
      sub.progress[currentIdx].status = 'completed';
      const {_id} = await createCertificate(userId)
      sub.isCompleted =  true;
      sub.CertificateId =  _id;
    }else{
    sub.progress[currentIdx+1].status = 'available';
    sub.progress[currentIdx+1].openedAt = now;
    sub.progress[currentIdx].status = 'completed';
    }
  }


  await sub.save();
  return {
      success: true,
      message: "Course Upgraded successfully"
    };;
}

async function seedCourseModulesQuestions() {
  try {
    // 1) Skip if course already exists
    const existingCourse = await Course.findOne({ title: "ADHD Nursing Proficiency Course" });
    if (existingCourse) {
      console.log("✅ Course already exists. Skipping seed.");
      return;
    }


    // 2) Insert Course (no manual _id)
    const course = await Course.create({
      title: "ADHD Nursing Proficiency Course",
      courseduration: "4 hours (self-paced)",
      certification: "ADHD Nursing Proficiency Certificate",
      passRequirement: "100% on all module assessments – 10 questions each module",
      overview: "Professional Development Program for Mental Health Practice",
      description:
        `Welcome to the ADHD Nursing Proficiency Course - your pathway to becoming an ADHD
        care expert. This comprehensive training transforms registered nurses into confident, 
        competent ADHD specialists through eight structured modules covering everything 
        from neurobiology to crisis management.`
    });


    // 3) Insert Modules (no manual _id)

    const modules = await CourseModule.insertMany([
      {
        courseId: course._id,
        title: "ADHD Fundamentals & Neurobiology",
        duration: "Allow 30 minutes",
        content:
          `
        <article class="mx-auto px-4 py-10 text-slate-800">
          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Understand ADHD as a neurodevelopmental disorder with biological foundations</li>
              <li>Identify and differentiate the three core symptom domains</li>
              <li>Distinguish ADHD from commonly confused conditions</li>
              <li>Recognize how brain differences translate into observable behaviours</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Understanding ADHD: Beyond the Stereotypes</h3>
            <p class="mb-4">
              ADHD affects 5-7% of children and 2.5-4% of adults globally. It's a legitimate neurodevelopmental condition - 
              not a character flaw, parenting failure, or lack of willpower.
            </p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Key Facts:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Persistent across lifespan (symptoms may change but don't disappear)</li>
              <li>Strong genetic component (70-80% heritability)</li>
              <li>Affects brain development and neurotransmitter function</li>
              <li>Creates real functional impairment in multiple life domains</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">The Neurobiological Foundation</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Brain Differences in ADHD:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Prefrontal Cortex: 2-3 year developmental delay affecting executive functions</li>
              <li>Basal Ganglia: Dysfunction in motor control and reward processing</li>
              <li>Neural Networks: Reduced connectivity between attention and control regions</li>
              <li>Neurotransmitters: Primarily dopamine and norepinephrine dysregulation</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">What This Means Clinically:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Symptoms aren't voluntary - they reflect brain-based differences</li>
              <li>Medication works by correcting neurotransmitter imbalances</li>
              <li>Environmental strategies can help but don't "cure" the underlying neurobiology</li>
              <li>Understanding reduces stigma and improves treatment adherence</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Core Symptom Domains</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">1. Inattention Symptoms:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Difficulty sustaining attention to tasks or activities</li>
              <li>Poor attention to detail, makes careless mistakes</li>
              <li>Doesn't seem to listen when spoken to directly</li>
              <li>Fails to follow through on instructions or complete tasks</li>
              <li>Difficulties organizing tasks and activities</li>
              <li>Avoids tasks requiring sustained mental effort</li>
              <li>Frequently loses necessary items (keys, papers, tools)</li>
              <li>Easily distracted by extraneous stimuli</li>
              <li>Forgetful in daily activities</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">2. Hyperactivity Symptoms:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Fidgets with hands/feet or squirms in seat</li>
              <li>Leaves seat when remaining seated is expected</li>
              <li>Runs or climbs inappropriately (restlessness in adults)</li>
              <li>Unable to engage in leisure activities quietly</li>
              <li>"On the go" or acts as if "driven by a motor"</li>
              <li>Talks excessively</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">3. Impulsivity Symptoms:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Blurts out answers before questions completed</li>
              <li>Difficulties waiting turn</li>
              <li>Interrupts or intrudes on others</li>
              <li>Makes important decisions without considering consequences</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">ADHD Presentations</h3>
            <h4 class="text-base font-semibold text-slate-800 mb-2">Combined Presentation (Most Common):</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Meets criteria for both inattentive and hyperactive-impulsive symptoms</li>
              <li>Typically diagnosed earlier due to disruptive behaviours</li>
              <li>More likely to receive treatment</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Predominantly Inattentive:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Primarily inattentive symptoms with minimal hyperactivity</li>
              <li>Often missed, especially in females</li>
              <li>May appear as "daydreaming" or "spacey"</li>
              <li>Academic struggles without behavioural problems</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Predominantly Hyperactive-Impulsive:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Primarily hyperactive and impulsive symptoms</li>
              <li>More common in younger children</li>
              <li>Often develops into combined presentation over time</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Differential Diagnosis Considerations</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Conditions That Can Mimic ADHD:</h4>
            <p class="mb-2"><strong>Anxiety Disorders:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Attention problems worsen during stress</li>
              <li>Physical symptoms (racing heart, sweating)</li>
              <li>Avoidance of feared situations</li>
              <li>Responds to anxiety treatment</li>
            </ul>

            <p class="mb-2"><strong>Depression:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Concentration difficulties with mood changes</li>
              <li>Loss of interest in activities</li>
              <li>Sleep and appetite changes</li>
              <li>Feelings of worthlessness or guilt</li>
            </ul>

            <p class="mb-2"><strong>Learning Disabilities:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Specific academic skill deficits</li>
              <li>Normal attention in non-academic areas</li>
              <li>Processing difficulties in specific domains</li>
            </ul>

            <p class="mb-2"><strong>Sleep Disorders:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Attention problems due to fatigue</li>
              <li>Behavioural symptoms improve with better sleep</li>
              <li>Snoring, restless sleep, or sleep apnoea symptoms</li>
            </ul>

            <p class="mb-2"><strong>Trauma/PTSD:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Hypervigilance mimicking hyperactivity</li>
              <li>Concentration problems related to intrusive thoughts</li>
              <li>Sleep disturbances and emotional dysregulation</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Case Study: Recognizing Complex Presentations</h3>
            <p class="mb-4"><strong>Emma, 14, High School Student</strong></p>
            <p class="mb-4">
              Emma was referred for evaluation after struggling academically despite being considered "bright" by teachers. 
              She's quiet in class, rarely disruptive, but consistently turns in incomplete assignments and loses important papers. 
              Teachers describe her as "in her own world" and "not applying herself."
            </p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Key Indicators of Inattentive ADHD:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>Academic struggles without behavioural problems</li>
              <li>Described as bright but underachieving</li>
              <li>Organization and completion difficulties</li>
              <li>"Spacey" or "daydreaming" presentation</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Why This Might Be Missed:</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
              <li>No disruptive behaviours drawing attention</li>
              <li>Internalizing rather than externalizing symptoms</li>
              <li>Gender bias (ADHD often underdiagnosed in females)</li>
              <li>Symptoms attributed to motivation rather than neurobiology</li>
            </ul>

            <p class="mb-2"><strong>Clinical Significance:</strong> Emma represents the predominantly inattentive presentation often overlooked because it doesn't disrupt others. Early recognition and treatment could prevent years of academic struggle and damaged self-esteem.</p>
          </section>
        </article>
          `
      },

      {
        courseId: course._id,
        title: "ADHD Medications & Pharmacology",
        duration: "30 minutes",
        content:
         `
        <article class="mx-auto px-4 py-10 text-slate-800">
        <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
          <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
          <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
            <li>Understand mechanisms of action for stimulant and non-stimulant medications</li>
            <li>Identify monitoring parameters and common side effects</li>
            <li>Recognize serious adverse reactions requiring immediate intervention</li>
            <li>Apply medication knowledge to patient education and monitoring</li>
          </ul>
        </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Medication Overview</h3>
    <p class="mb-4">
      ADHD medications are among the most researched treatments in psychiatry, with over 70 years of clinical use and evidence from hundreds of studies. 
      Approximately 70-80% of patients respond well to stimulant medications, with non-stimulants providing alternatives for those who don't respond or 
      experience intolerable side effects.
    </p>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Treatment Goals:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Reduce core ADHD symptoms (inattention, hyperactivity, impulsivity)</li>
      <li>Improve functional outcomes (academic, occupational, social)</li>
      <li>Minimize side effects and optimize quality of life</li>
      <li>Support long-term management and success</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Stimulant Medications: First-Line Treatment</h3>
    <p class="mb-4">
      Stimulants work by blocking reuptake of dopamine and norepinephrine, increasing availability of these neurotransmitters in brain regions responsible 
      for attention and executive function.
    </p>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Methylphenidate-Based Medications:</h4>
    <p class="mb-2"><strong>Immediate-Release (3-5 hour duration):</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Ritalin IR: 5mg, 10mg, 20mg tablets</li>
      <li>Advantages: Precise dose timing, easy titration, flexible scheduling</li>
      <li>Disadvantages: Multiple daily doses, potential for rebound symptoms</li>
    </ul>

    <p class="mb-2"><strong>Extended-Release (8-12 hour duration):</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Concerta: Uses osmotic pump technology for consistent delivery</li>
      <li>Ritalin LA: Biphasic release (immediate + delayed)</li>
      <li>Advantages: Once-daily dosing, consistent coverage, better adherence</li>
      <li>Disadvantages: Less flexibility, may require dose adjustments for timing</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Amphetamine-Based Medications:</h4>
    <p class="mb-2"><strong>Mechanism:</strong> Dual action - blocks reuptake AND promotes neurotransmitter release</p>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Key Medications:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>
        Vyvanse (lisdexamfetamine)
        <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mt-2">
          <li>Prodrug requiring metabolic activation</li>
          <li>10-12 hour duration</li>
          <li>Abuse-resistant (crushing/snorting ineffective)</li>
          <li>Consistent, smooth coverage</li>
        </ul>
      </li>
      <li>Adderall XR: 8-12 hour mixed amphetamine salts</li>
      <li>Dexedrine: Pure dextroamphetamine, 4-6 hours</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Non-Stimulant Medications</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Atomoxetine (Strattera)</h4>
    <p class="mb-2"><strong>Mechanism:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
      <li>Selective norepinephrine reuptake inhibitor</li>
      <li>24-hour coverage with once-daily dosing</li>
      <li>No abuse potential</li>
    </ul>

    <p class="mb-2"><strong>Key Features:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
      <li>Takes 4-6 weeks for full therapeutic effect</li>
      <li>Helpful for patients with tics, substance use history, or anxiety</li>
      <li><strong>Black Box Warning:</strong> Suicidal ideation in children/adolescents</li>
    </ul>

    <p class="mb-2"><strong>Monitoring Requirements:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Liver function tests at baseline and periodically</li>
      <li>Suicidal ideation assessment, especially first 4 weeks</li>
      <li>Blood pressure and heart rate monitoring</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Alpha-2 Agonists</h4>
    <p class="mb-2"><strong>Guanfacine (Intuniv):</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Enhances prefrontal cortex function</li>
      <li>Particularly effective for hyperactivity/impulsivity</li>
      <li>Can be used as monotherapy or adjunct to stimulants</li>
      <li>Helps with emotional regulation</li>
    </ul>

    <p class="mb-2"><strong>Clonidine (Kapvay):</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Often used for sleep difficulties and tics</li>
      <li>Sedating effects can be beneficial for some patients</li>
      <li>Risk of rebound hypertension if stopped abruptly</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Monitoring and Safety</h3>

    <p class="mb-2"><strong>Baseline Assessment:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Complete medical history and physical exam</li>
      <li>Family history of cardiac conditions</li>
      <li>Baseline vital signs, height, and weight</li>
      <li>Assessment for contraindications</li>
    </ul>

    <p class="mb-2"><strong>Ongoing Monitoring Schedule:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Initial Phase: Weekly visits for first month</li>
      <li>Titration Phase: Every 2-4 weeks until optimal dose</li>
      <li>Maintenance Phase: Every 3 months minimum</li>
      <li>Annual: Comprehensive physical exam</li>
    </ul>

    <p class="mb-2"><strong>Key Monitoring Parameters:</strong></p>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Cardiovascular:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Blood pressure and heart rate at each visit</li>
      <li>Consider ECG if family history of cardiac disease</li>
      <li>Watch for chest pain, palpitations, shortness of breath</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Growth (Paediatric Patients):</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Plot height and weight on standardized charts</li>
      <li>Calculate growth velocity</li>
      <li>Consider medication holidays if significant growth suppression</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Psychiatric:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Mood changes, irritability, or emotional lability</li>
      <li>Sleep patterns and quality</li>
      <li>Appetite and eating patterns</li>
      <li>Development of tics or other movement disorders</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Common Side Effects and Management</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Appetite Suppression (80% of patients)</h4>
    <p class="mb-2"><strong>Management Strategies:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
      <li>Eat substantial breakfast before medication</li>
      <li>Nutritious snacks during low-appetite periods</li>
      <li>Larger evening meals when appetite returns</li>
      <li>Protein-rich foods and calorie-dense options</li>
    </ul>
    <p class="mb-2"><strong>When to Escalate:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Weight loss &gt;5% in children</li>
      <li>Failure to gain weight appropriately</li>
      <li>Nutritional deficiencies developing</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Sleep Difficulties (60% of patients)</h4>
    <p class="mb-2"><strong>Types:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
      <li>Sleep onset insomnia (most common)</li>
      <li>Frequent night wakings</li>
      <li>Early morning awakening</li>
      <li>Non-restorative sleep</li>
    </ul>
    <p class="mb-2"><strong>Management:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Earlier medication administration</li>
      <li>Sleep hygiene education</li>
      <li>Avoid caffeine and screens before bed</li>
      <li>Consider medication holidays if severe</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Emotional Changes</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
      <li>Rebound irritability as medication wears off</li>
      <li>Mood lability or increased emotional sensitivity</li>
      <li>"Zombie-like" effect with over-medication</li>
    </ul>
    <p class="mb-2"><strong>Management:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Adjust dose timing</li>
      <li>Teach coping strategies for rebound periods</li>
      <li>Consider dose reduction if mood changes severe</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Serious Adverse Reactions</h3>
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Immediate Medical Attention Required</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Cardiovascular Emergencies:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Chest pain or significant palpitations</li>
      <li>Sustained heart rate &gt;120 bpm at rest</li>
      <li>Blood pressure &gt;95th percentile (paediatric) or &gt;140/90 (adult)</li>
      <li>Dizziness with activity or at rest</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Psychiatric Emergencies:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>New onset hallucinations or delusions</li>
      <li>Manic symptoms (decreased sleep, grandiosity, racing thoughts)</li>
      <li>Suicidal ideation (especially with atomoxetine)</li>
      <li>Severe mood changes or aggressive behavior</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Other Serious Reactions:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Severe allergic reactions</li>
      <li>Liver dysfunction (with atomoxetine)</li>
      <li>Priapism (rare but requires emergency care)</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Case Study: Medication Optimization</h3>
    <p class="mb-4"><strong>Marcus, 16, High School Student</strong></p>
    <p class="mb-4">
      Marcus started on Ritalin IR 10mg twice daily with good initial response. However, his parents noticed his symptoms 
      returned strongly in the afternoon, affecting homework completion and family interactions. He also experienced appetite 
      suppression during lunch, losing 8 pounds over 6 weeks.
    </p>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Medication wearing off too early for afternoon/evening needs</li>
      <li>Appetite suppression during peak medication effect</li>
      <li>Overall positive response to methylphenidate class</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Intervention:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Switched to Concerta 36mg once daily for consistent coverage</li>
      <li>Implemented nutrition plan: large breakfast pre-medication, evening meal focus</li>
      <li>Scheduled follow-up in 2 weeks</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Outcome:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Improved afternoon symptom control</li>
      <li>Better homework completion</li>
      <li>Weight stabilized with nutritional interventions</li>
      <li>Maintained excellent academic performance</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Key Learning Points:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Extended-release formulations can address timing issues</li>
      <li>Side effect management often allows continuation of effective medications</li>
      <li>Systematic monitoring enables optimization rather than medication switching</li>
    </ul>
  </section>
  </article>
          `
      },
      {
        courseId: course._id,
        title: "Patient Assessment & Telehealth Monitoring",
        duration: "30 minutes",
        description: "Explore evidence-based treatment approaches and medication management.",
        content:
              `<article class="mx-auto px-4 py-10 text-slate-800">

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Conduct comprehensive ADHD medication monitoring sessions</li>
      <li>Adapt assessment techniques for telehealth delivery</li>
      <li>Use validated assessment tools effectively</li>
      <li>Recognize cultural factors affecting assessment accuracy</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">The Framework for Effective Assessment</h3>
    <p class="mb-4">Effective ADHD monitoring combines systematic evaluation with clinical judgment, balancing objective measurements with patient experiences. Your assessment determines treatment adjustments that can significantly impact patient functioning and quality of life.</p>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Goals:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Evaluate medication effectiveness objectively</li>
      <li>Monitor for side effects and safety concerns</li>
      <li>Assess functional improvement in real-world settings</li>
      <li>Guide treatment optimization decisions</li>
      <li>Support patient education and engagement</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Pre-Session Preparation</h3>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Essential Preparation Steps:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Review previous session notes for trends and patterns</li>
      <li>Check medication adherence data and any patient-reported concerns</li>
      <li>Prepare standardized assessment tools</li>
      <li>Ensure technology is working for telehealth sessions</li>
      <li>Review any communications from family, school, or other providers</li>
    </ul>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Pattern Recognition:(Look for trends across multiple visits rather than focusing only on current symptoms)</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Gradual symptom worsening might indicate tolerance or dose optimization needs</li>
      <li>Seasonal variations in symptoms may require schedule adjustments</li>
      <li>Side effect progression could signal need for intervention</li>
    </ul>
  </section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Structured Assessment Protocol</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Session Opening (5 minutes):</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Ask patient-centred questions: “What’s most important to discuss today?”</li>
      <li>Allow patients to share primary concerns before structured questioning</li>
      <li>Set agenda collaboratively to address both clinical needs and patient priorities</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Systematic Symptom Evaluation (10 minutes):</h4>
    <p class="mb-2"><strong>ADHD Rating Scale Administration:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Use consistently across all visits for objective tracking</li>
      <li>Rate symptoms in multiple settings (home, work/school, social)</li>
      <li>Compare current scores to baseline and previous visits</li>
      <li>Explore meaning behind numerical changes</li>
    </ul>
    <p class="mb-2"><strong>Functional Assessment:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li><strong>Academic/Occupational Performance:</strong> Task completion, quality of work, relationship with supervisors/teachers</li>
      <li><strong>Social Relationships:</strong> Family dynamics, friendships, communication patterns</li>
      <li><strong>Daily Living Skills:</strong> Organization, time management, self-care, responsibility completion</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Medication-Specific Assessment (10 minutes):</h4>
    <p class="mb-2"><strong>Adherence Evaluation:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Missed doses: frequency, timing, reasons</li>
      <li>Timing consistency: taking medication at optimal times</li>
      <li>Storage and handling: proper medication management</li>
    </ul>
    <p class="mb-2"><strong>Side Effect Screening:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
      <li>Systematic review using standardized checklist</li>
      <li>Appetite, sleep, mood, growth (paediatric), cardiovascular symptoms</li>
      <li>Impact on daily functioning and quality of life</li>
    </ul>
    <p class="mb-2"><strong>Effectiveness Assessment:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Onset and duration of medication effects</li>
      <li>Symptom control throughout the day</li>
      <li>Breakthrough symptoms during coverage periods</li>
    </ul>
  </section>

  <section class="bg-white border border-black-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-black-900 mb-2">ADHD Session Protocol Guide: 10–15 Minute Roadmap</h3>

  <!-- Pre-Session Setup -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Pre-Session Setup (1–2 minutes):</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-4">
    <li>Review previous session notes and current medications</li>
    <li>Prepare assessment materials and ensure technology is working</li>
    <li>Have emergency contact information readily available</li>
  </ul>

  <!-- Session Structure -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Session Structure and Specific Questions:</h4>

  <!-- Opening Assessment -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Opening Assessment (3–4 minutes):</h4>
  <p class="mb-2"><strong>Start with open-ended engagement:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How have things been going since we last talked?"</li>
    <li>"What's working well with your medication right now?"</li>
    <li>"Is there anything specific you want to make sure we discuss today?"</li>
  </ul>
  <p class="mb-2"><strong>Observe while patient responds:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-4">
    <li>Eye contact and attention span during conversation</li>
    <li>Motor restlessness (fidgeting, position changes)</li>
    <li>Speech rate (rapid speech may indicate over-stimulation)</li>
    <li>Mood and emotional presentation</li>
  </ul>

  <!-- Medication Adherence -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Medication Adherence Check (2–3 minutes):</h4>
  <p class="mb-2"><strong>Specific Questions to Ask:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How many doses have you missed in the past week?"</li>
    <li>"What time do you usually take your medication each day?"</li>
    <li>"Have you had any problems remembering or any days you couldn't take it?"</li>
    <li>"Are you taking it with food, without food, or does it vary?"</li>
  </ul>
  <p class="mb-2"><strong>What to Look For:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>Hesitation or vague answers (may indicate adherence problems)</li>
    <li>Consistent timing patterns vs. erratic schedules</li>
    <li>Understanding of proper medication administration</li>
  </ul>
  <p class="mb-2"><strong>Red Flags:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-4">
    <li>Missing &gt;2 doses per week consistently</li>
    <li>Taking medication at very inconsistent times</li>
    <li>Confusion about dosing instructions</li>
  </ul>

  <!-- Side Effect Review -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Side Effect Systematic Review (3–4 minutes):</h4>
  <p class="mb-2"><strong>Appetite and Weight:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How's your appetite been? When do you feel least hungry during the day?"</li>
    <li>"Have you noticed any weight changes?"</li>
    <li>"Are you able to eat breakfast before your medication?"</li>
  </ul>
  <p class="mb-2"><strong>Sleep Patterns:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How long does it take you to fall asleep at night?"</li>
    <li>"Are you waking up during the night or too early in the morning?"</li>
    <li>"Do you feel rested when you wake up?"</li>
  </ul>
  <p class="mb-2"><strong>Mood and Emotional Changes:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"Have you noticed any changes in your mood, especially in the evening?"</li>
    <li>"Are you more irritable or emotional than usual?"</li>
    <li>"Any feelings of sadness or anxiety that are new or worse?"</li>
  </ul>
  <p class="mb-2"><strong>Physical Symptoms:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"Any headaches, stomach-aches, or chest discomfort?"</li>
    <li>"Have you noticed your heart beating fast or irregularly?"</li>
    <li>"Any dizziness or feeling lightheaded?"</li>
  </ul>
  <p class="mb-2"><strong>What to Observe:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-4">
    <li>Patient's physical appearance (weight loss, fatigue, agitation)</li>
    <li>Vital signs if indicated by complaints</li>
    <li>Changes from baseline presentation</li>
  </ul>

  <!-- Effectiveness -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Effectiveness Assessment (2–3 minutes):</h4>
  <p class="mb-2"><strong>Functional Improvement Questions:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How are you doing with [work/school] tasks compared to before medication?"</li>
    <li>"Are you able to complete things you start?"</li>
    <li>"How are your relationships with [family/coworkers/classmates]?"</li>
    <li>"What's the biggest improvement you've noticed?"</li>
  </ul>
  <p class="mb-2"><strong>Timing and Duration Questions:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"How long after taking your medication do you notice it working?"</li>
    <li>"What time of day do you feel it wearing off?"</li>
    <li>"Are there times during the day when symptoms come back?"</li>
  </ul>
  <p class="mb-2"><strong>What to Look For:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-4">
    <li>Specific examples of functional improvement</li>
    <li>Consistent daily coverage vs. breakthrough symptoms</li>
    <li>Quality of life improvements beyond just symptom reduction</li>
  </ul>

  <!-- Closing -->
  <h4 class="text-base font-semibold text-black-800 mb-2">Session Closing and Planning (2–3 minutes):</h4>
  <p class="mb-2"><strong>Summarize Key Findings:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"It sounds like your medication is working well for [specific areas], and you're managing the [specific side effect] effectively."</li>
    <li>"The main things I want to keep an eye on are [specific concerns]."</li>
  </ul>
  <p class="mb-2"><strong>Provide Education/Reassurance:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>Address any concerns that arose during session</li>
    <li>Reinforce positive changes and progress</li>
    <li>Give specific guidance for side effect management if needed</li>
  </ul>
  <p class="mb-2"><strong>Plan Next Steps:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600 mb-3">
    <li>"Continue your current medication exactly as prescribed"</li>
    <li>"Try [specific strategy] for [specific issue] and let me know how it goes"</li>
    <li>"Contact us immediately if you experience [specific red flag symptoms]"</li>
  </ul>
  <p class="mb-2"><strong>Schedule Follow-up:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black-600">
    <li>Confirm next appointment timing</li>
    <li>Provide clear instructions for emergency contact if needed</li>
  </ul>
</section>

  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Quick Reference: RED FLAGS Requiring Immediate Escalation</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">During ANY Session, Escalate Immediately if Patient Reports:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Chest pain, significant palpitations, or shortness of breath</li>
    <li>New thoughts of self-harm or suicide</li>
    <li>Hallucinations, paranoid thoughts, or unusual beliefs</li>
    <li>Severe mood changes or aggressive behavior</li>
    <li>Sleeping &lt;3 hours per night without feeling tired</li>
    <li>Signs of manic behavior (grandiosity, racing thoughts, excessive activity)</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Physical Observations Requiring Immediate Attention:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>Heart rate &gt;120 bpm at rest</li>
    <li>Blood pressure significantly elevated from baseline</li>
    <li>Visible tremor, sweating, or signs of distress</li>
    <li>Significant weight loss (&gt;5% in children, &gt;10% in adults)</li>
    <li>Appears intoxicated or under influence of substances</li>
  </ul>
</section>



<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Session Documentation Template</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Quick Documentation Framework:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Adherence: "[Number] missed doses this week, taking at [time] daily"</li>
    <li>Side Effects: "Reports [specific side effects] rated [severity] - [management strategy discussed]"</li>
    <li>Effectiveness: "Functional improvement in [specific areas], continued symptoms in [areas]"</li>
    <li>Plan: "Continue current regimen, [specific recommendations], follow-up in [timeframe]"</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Common Session Scenarios and Responses</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Scenario 1: "I think my medication stopped working"</h4>
  <p class="text-slate-900 mb-1"><strong>Ask:</strong> "When did you first notice this change? Have you missed any doses? Any new stress or changes in your routine?"</p>
  <p class="text-slate-900 mb-4"><strong>Look for:</strong> Adherence issues, life stressors, need for dose adjustment</p>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Scenario 2: "I'm having trouble sleeping"</h4>
  <p class="text-slate-900 mb-1"><strong>Ask:</strong> "What time are you taking your medication? How long has this been going on? What's your bedtime routine like?"</p>
  <p class="text-slate-900 mb-4"><strong>Look for:</strong> Timing issues, sleep hygiene problems, dose-related effects</p>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Scenario 3: "My family says I'm more irritable"</h4>
  <p class="text-slate-900 mb-1"><strong>Ask:</strong> "What time of day does this happen? Is it getting worse over time? Any other mood changes?"</p>
  <p class="text-slate-900 mb-4"><strong>Look for:</strong> Rebound effects, mood lability, emerging depression/anxiety</p>

  <p class="text-slate-900 mb-4">This protocol ensures every nurse conducts thorough, consistent, and professional sessions while catching important issues early.</p>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Telehealth-Specific Considerations</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Technology Optimization:</h4>

  <p class="text-slate-900 mb-1"><strong>Visual Assessment:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Ensure camera shows patient's face and upper body</li>
    <li>Observe for fidgeting, restlessness, or motor symptoms</li>
    <li>Note attention span and engagement during session</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Audio Quality:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Clear communication essential for accurate assessment</li>
    <li>Listen for speech rate changes (rapid speech may indicate over-stimulation)</li>
    <li>Ensure patient can hear and understand instructions clearly</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Environmental Factors:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Private, quiet space for confidential discussion</li>
    <li>Minimize distractions that could affect assessment accuracy</li>
    <li>Backup communication method if technology fails</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Telehealth Assessment Adaptations:</h4>

  <p class="text-slate-900 mb-1"><strong>Modified Observation Techniques:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Ask patients to demonstrate organization skills (show workspace, backpack)</li>
    <li>Have patients walk through daily routine challenges</li>
    <li>Request family input when appropriate and with consent</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Enhanced Collateral Information:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Electronic completion of rating scales by teachers or family</li>
    <li>Photo documentation of organization systems or homework completion</li>
    <li>School performance data shared electronically</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Cultural Competency in Assessment</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Cultural Variations in Presentation:</h4>

  <p class="text-slate-900 mb-1"><strong>Family Attitudes Toward Mental Health:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Some cultures may view ADHD symptoms as character issues rather than medical conditions</li>
    <li>Medication use may be stigmatized or preferred over behavioural interventions</li>
    <li>Authority relationships may affect honest reporting of problems</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Communication Styles:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Direct questioning may be uncomfortable in some cultures</li>
    <li>Family hierarchy may influence who speaks about patient's symptoms</li>
    <li>Language barriers can affect symptom description accuracy</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Socioeconomic Considerations:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Financial stress can worsen ADHD symptoms or mimic them</li>
    <li>Access to quiet study space or consistent internet for telehealth</li>
    <li>Work schedules may affect medication timing or appointment availability</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Assessment Adaptations:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Use culturally appropriate language and examples</li>
    <li>Involve family members respectfully based on cultural norms</li>
    <li>Consider socioeconomic factors that might influence treatment adherence</li>
    <li>Provide assessment materials in primary language when possible</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Using Standardized Assessment Tools</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">ADHD Rating Scale (18 items):</h4>

  <p class="text-slate-900 mb-1"><strong>Administration Guidelines:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Rate each symptom 0-3 (never, sometimes, often, very often)</li>
    <li>Consider symptoms across multiple settings</li>
    <li>Focus on past 6 months for diagnostic purposes, past month for monitoring</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Interpretation:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Compare scores to age and gender norms</li>
    <li>Track changes over time rather than focusing on single scores</li>
    <li>Combine with functional assessment for complete picture</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Clinical Global Impression (CGI):</h4>

  <p class="text-slate-900 mb-1"><strong>Severity Scale (1-7):</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>1 = Normal, not at all ill</li>
    <li>2 = Borderline mentally ill</li>
    <li>3 = Mildly ill</li>
    <li>4 = Moderately ill</li>
    <li>5 = Markedly ill</li>
    <li>6 = Severely ill</li>
    <li>7 = Extremely ill</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Improvement Scale (1-7):</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>1 = Very much improved</li>
    <li>2 = Much improved</li>
    <li>3 = Minimally improved</li>
    <li>4 = No change</li>
    <li>5 = Minimally worse</li>
    <li>6 = Much worse</li>
    <li>7 = Very much worse</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Recognizing Assessment Red Flags</h3>

  <p class="text-slate-900 mb-1"><strong>Concerning Patterns:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Significant discrepancies between patient and family reports</li>
    <li>Sudden changes in functioning without clear cause</li>
    <li>New psychiatric symptoms not previously present</li>
    <li>Signs of medication misuse or diversion</li>
    <li>Deteriorating academic or occupational performance despite reported symptom improvement</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>When to Seek Additional Information:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Contact schools for academic performance data</li>
    <li>Request family observations of home functioning</li>
    <li>Consider psychological testing for learning disabilities</li>
    <li>Evaluate for comorbid psychiatric conditions</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Documentation and Communication</h3>

  <p class="text-slate-900 mb-1"><strong>Assessment Documentation:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Objective symptom ratings and functional measures</li>
    <li>Specific examples of improvement or continued challenges</li>
    <li>Side effect assessment results</li>
    <li>Clinical impression and treatment plan changes</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Communication with Prescribing Providers: Provide specific, actionable information:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>"Patient shows 60% improvement in attention symptoms on current Concerta dose, with mild appetite suppression managed through nutrition strategies. Recommend continuing current regimen."</li>
    <li>Avoid vague statements like "patient doing well" or "having some problems"</li>
  </ul>
</section>

</article>
          `
      },

      {
        courseId: course._id,
        title: "Managing Side Effects & Crisis Intervention",
        duration: "30 minutes",
        description: "Develop effective communication skills for working with ADHD patients.",
        content:`
              <article class="mx-auto px-4 py-10 text-slate-800">
                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Distinguish between manageable side effects and serious adverse reactions</li>
                    <li>Implement evidence-based interventions for common side effects</li>
                    <li>Recognize psychiatric emergencies requiring immediate escalation</li>
                    <li>Develop crisis intervention skills for ADHD populations</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Understanding ADHD Medication Side Effects</h3>
                  <p class="mb-4">
                    Most ADHD medication side effects are predictable, manageable, and often resolve with appropriate interventions. 
                    Your expertise in side effect management can mean the difference between successful long-term treatment and 
                    premature medication discontinuation.
                  </p>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Side Effect Categories:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Common and manageable: Appetite suppression, sleep difficulties, mild mood changes</li>
                    <li>Concerning but treatable: Significant weight loss, persistent insomnia, rebound irritability</li>
                    <li>Serious requiring immediate attention: Cardiac symptoms, psychotic symptoms, suicidal ideation</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Common Side Effects: Systematic Management</h3>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Appetite Suppression and Weight Management</h4>
                  <p class="mb-2"><strong>Prevalence:</strong> Affects 70-80% of patients on stimulant medications</p>
                  <p class="mb-4"><strong>Mechanism:</strong> Stimulants affect hypothalamic appetite centres, reducing hunger particularly during peak medication effects (2-4 hours post-dose)</p>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Questions:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>"When do you feel least hungry during the day?"</li>
                    <li>"What foods still seem appealing when you're not very hungry?"</li>
                    <li>"How is your appetite in the evening when medication wears off?"</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Management Strategies:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-2">
                    <li><strong>Timing-based approaches:</strong> 
                      <ul class="list-disc pl-5 mt-2 space-y-2 marker:text-sky-600">
                        <li>Large, protein-rich breakfast before medication</li>
                        <li>Nutritious snacks available during low-appetite periods</li>
                        <li>Substantial evening meals when appetite returns</li>
                      </ul>
                    </li>
                    <li><strong>Food selection:</strong> 
                      <ul class="list-disc pl-5 mt-2 space-y-2 marker:text-sky-600">
                        <li>High-calorie, nutrient-dense options (nuts, cheese, smoothies)</li>
                        <li>Foods that remain palatable during appetite suppression</li>
                        <li>Liquid calories (milk, protein shakes) often better tolerated</li>
                      </ul>
                    </li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Escalation Criteria:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Weight loss &gt;5% in children or &gt;10% in adults</li>
                    <li>Failure to gain weight appropriately in growing children</li>
                    <li>Signs of nutritional deficiency</li>
                    <li>Patient distress about eating difficulties</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Sleep Disturbances</h4>
                  <p class="mb-2"><strong>Prevalence:</strong> 50-70% experience some sleep-related changes</p>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Types and Management:</h4>
                  <p class="mb-2"><strong>Sleep Onset Insomnia (Most Common):</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Causes: Medication effects persisting into evening, anxiety about sleep</li>
                    <li>Management: 
                      <ul class="list-disc pl-5 mt-2 space-y-2 marker:text-sky-600">
                        <li>Earlier medication administration (within reasonable limits)</li>
                        <li>Sleep hygiene education</li>
                        <li>Relaxation techniques</li>
                        <li>Consider shorter-acting formulations if severe</li>
                      </ul>
                    </li>
                  </ul>

                  <p class="mb-2"><strong>Sleep Maintenance Problems:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Causes: Medication metabolism variations, anxiety, environmental factors</li>
                    <li>Management:
                      <ul class="list-disc pl-5 mt-2 space-y-2 marker:text-sky-600">
                        <li>Address environmental factors (noise, light, temperature)</li>
                        <li>Evaluate for underlying sleep disorders</li>
                        <li>Consider sleep study if persistent</li>
                      </ul>
                    </li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Sleep Hygiene Education:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Consistent bedtime routine</li>
                    <li>No screens 1 hour before bed</li>
                    <li>Comfortable sleep environment</li>
                    <li>Avoid caffeine after medication dose</li>
                    <li>Regular exercise (but not close to bedtime)</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h4 class="text-base font-semibold text-slate-800 mb-2">Emotional Regulation Changes</h4>

                  <p class="mb-2"><strong>Rebound Irritability:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Timing: Occurs 8-12 hours after medication dose as effects wear off</li>
                    <li>Duration: Typically 1-3 hours</li>
                    <li>Management: 
                      <ul class="list-disc pl-5 mt-2 space-y-2 marker:text-sky-600">
                        <li>Prepare patients and families for predictable timing</li>
                        <li>Schedule less demanding activities during rebound periods</li>
                        <li>Nutritious snacks may help (blood sugar fluctuations worsen mood)</li>
                        <li>Brief physical activity or relaxation techniques</li>
                      </ul>
                    </li>
                  </ul>

                  <p class="mb-2"><strong>Mood Lability:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Presentation: Increased emotional sensitivity, quicker to tears or anger</li>
                    <li>Assessment: Distinguish from underlying mood disorders</li>
                    <li>Management: Often dose-related; consider gradual reduction</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Serious Adverse Reactions: Emergency Recognition</h3>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Cardiovascular Emergencies</h4>
                  <p class="mb-2"><strong>Immediate Escalation Required:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Chest pain or significant palpitations</li>
                    <li>Sustained heart rate &gt;120 bpm at rest</li>
                    <li>Blood pressure &gt;95th percentile (paediatric) or &gt;140/90 mmHg (adults)</li>
                    <li>Shortness of breath with mild activity</li>
                    <li>Dizziness or syncope</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Protocol:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Take vital signs immediately</li>
                    <li>Ask about timing relative to medication dose</li>
                    <li>Assess for associated symptoms (sweating, nausea, anxiety)</li>
                    <li>Review recent medication or dose changes</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Action Steps:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Discontinue medication immediately</li>
                    <li>Arrange urgent medical evaluation</li>
                    <li>Document symptoms and timeline carefully</li>
                    <li>Notify prescribing provider immediately</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h4 class="text-base font-semibold text-slate-800 mb-2">Psychiatric Emergencies</h4>

                  <p class="mb-2"><strong>Stimulant-Induced Psychosis (Rare but Serious):</strong></p>
                  <h4 class="text-base font-semibold text-slate-800 mb-2">Warning Signs:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>New hallucinations (visual or auditory)</li>
                    <li>Paranoid thoughts or delusions</li>
                    <li>Disorganized thinking or speech</li>
                    <li>Bizarre or inappropriate behavior</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Risk Factors:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>High doses or rapid dose increases</li>
                    <li>Family history of psychotic disorders</li>
                    <li>Substance use (particularly stimulants)</li>
                    <li>Sleep deprivation</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Immediate Actions:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Discontinue medication immediately</li>
                    <li>Ensure patient safety (remove potential dangers)</li>
                    <li>Arrange emergency psychiatric evaluation</li>
                    <li>Do not attempt to manage symptoms independently</li>
                  </ul>

                  <p class="mb-2"><strong>Mania/Hypomania:</strong></p>
                  <h4 class="text-base font-semibold text-slate-800 mb-2">Symptoms to Recognize:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Dramatically decreased need for sleep (≤3-4 hours without fatigue)</li>
                    <li>Grandiose thoughts or inflated self-esteem</li>
                    <li>Racing thoughts and rapid speech</li>
                    <li>Increased goal-directed activity or agitation</li>
                    <li>Poor judgment and risky behavior</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Questions:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>"How much sleep have you been getting? Do you feel rested?"</li>
                    <li>"Have your thoughts been racing or moving very quickly?"</li>
                    <li>"Have you been feeling unusually confident or like you could accomplish anything?"</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Suicidal Ideation and Risk Assessment</h3>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Risk Factors in ADHD Populations:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Higher rates of depression and anxiety</li>
                    <li>Impulsivity may lead to rapid action on suicidal thoughts</li>
                    <li>Academic or occupational failures affecting self-esteem</li>
                    <li>Social difficulties and relationship problems</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Risk Assessment Protocol:</h4>
                  <p class="mb-2"><strong>Direct Assessment Questions:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>"Are you having thoughts of hurting yourself?"</li>
                    <li>"Have you thought about ways you might end your life?"</li>
                    <li>"How close have you come to acting on these thoughts?"</li>
                    <li>"Do you have access to means of hurting yourself?"</li>
                  </ul>

                  <p class="mb-2"><strong>Protective Factors Assessment:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Supportive relationships</li>
                    <li>Future goals and plans</li>
                    <li>Religious or cultural beliefs</li>
                    <li>Previous successful coping with stress</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Safety Planning Elements:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Remove immediate means of self-harm</li>
                    <li>Identify trusted support persons with contact information</li>
                    <li>Provide crisis hotline numbers - Lifeline 13 11 14</li>
                    <li>Establish clear follow-up schedule</li>
                    <li>Consider need for emergency department evaluation</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Crisis Intervention for ADHD Populations</h3>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">De-escalation Strategies:</h4>
                  <p class="mb-2"><strong>Communication Approaches:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Use simple, clear language (executive function may be impaired during crisis)</li>
                    <li>Avoid lengthy explanations or multiple options</li>
                    <li>Acknowledge emotions while gently redirecting to safety</li>
                    <li>Provide structure when internal regulation is overwhelmed</li>
                  </ul>

                  <p class="mb-2"><strong>Environmental Modifications:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Reduce stimulation (noise, distractions)</li>
                    <li>Ensure physical safety</li>
                    <li>Create predictable, structured environment</li>
                    <li>Remove stressors when possible</li>
                  </ul>

                  <p class="mb-2"><strong>Immediate Stabilization:</strong></p>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Address basic needs (food, water, rest)</li>
                    <li>Arrange support person presence</li>
                    <li>Establish short-term safety plans</li>
                    <li>Increase monitoring frequency</li>
                  </ul>
                </section>

                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 class="text-xl font-semibold text-slate-900 mb-2">Case Study: Complex Side Effect Management</h3>
                  <p class="mb-4"><strong>Sarah, 19, College Student</strong></p>
                  <p class="mb-4">
                    Sarah started Adderall XR 20mg for ADHD with excellent academic improvement over 8 weeks. However, she developed concerning symptoms: lost 15 pounds, sleeps 3-4 hours nightly, reports feeling "wired and amazing," increased social activity, and made impulsive decisions like expensive purchases.
                  </p>

                
                <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <p class="mb-4"><strong>Case Study: Complex Side Effect Management</strong></p>
                  <p class="mb-4"><strong>Sarah, 19, College Student</strong></p>
                  <p class="mb-4">
                    Sarah started Adderall XR 20mg for ADHD with excellent academic improvement over 8 weeks. However, she developed concerning symptoms: lost 15 pounds, 
                    sleeps 3-4 hours nightly, reports feeling "wired and amazing," increased social activity, and made impulsive decisions like expensive purchases.
                  </p>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Clinical Assessment:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Weight loss beyond expected appetite suppression</li>
                    <li>Sleep reduction with maintained energy suggests possible mania</li>
                    <li>Increased activity and poor judgment concerning for mood episode</li>
                    <li>Recent stimulant initiation as potential trigger</li>
                  </ul>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Immediate Actions:</h4>
                  <ol class="list-decimal pl-5 space-y-2 marker:text-sky-600 mb-4">
                    <li>Discontinue Adderall XR immediately</li>
                    <li>Arrange urgent psychiatric evaluation within 24 hours</li>
                    <li>Contact family for support and monitoring</li>
                    <li>Assess for immediate safety risks</li>
                    <li>Document symptoms and timeline carefully</li>
                  </ol>

                  <h4 class="text-base font-semibold text-slate-800 mb-2">Key Learning Points:</h4>
                  <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                    <li>Not all problems are simple side effects - some require emergency intervention</li>
                    <li>Manic symptoms can be triggered by stimulant medications</li>
                    <li>Early recognition and prompt action prevent serious complications</li>
                    <li>Always consider psychiatric emergencies in differential diagnosis</li>
                  </ul>
                </section>
              </article>
              `
      },
      {
        courseId: course._id,
        title: "Comorbid Conditions & Complex Cases",
        duration: "30 minutes",
        description: "Learn about long-term care planning and patient follow-up strategies.",
        content:
          `<article class="mx-auto px-4 py-10 text-slate-800">
          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Recognize common ADHD comorbidities and their treatment implications</li>
              <li>Understand medication considerations for complex presentations</li>
              <li>Identify appropriate referral timing for specialist consultation</li>
              <li>Manage treatment expectations in multi-diagnosis patients</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">The Reality of ADHD Comorbidity</h3>
            <p class="mb-4">Research consistently shows that 60–80% of individuals with ADHD have at least one additional psychiatric condition. This high comorbidity rate transforms ADHD from straightforward medication management into complex care coordination requiring sophisticated clinical judgment.</p>
            <h4 class="text-base font-semibold text-slate-800 mb-2">Why Comorbidities Matter</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Affect medication selection and monitoring</li>
              <li>Influence treatment response and outcomes</li>
              <li>Require coordinated, often multidisciplinary care</li>
              <li>Impact prognosis and long-term functioning</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Anxiety Disorders: The Most Common Comorbidity</h3>
            <p class="mb-2"><strong>Prevalence:</strong> 25–35% of ADHD patients</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Bidirectional Relationship</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>ADHD symptoms create anxiety-provoking situations (failures, criticism, unpredictability)</li>
              <li>Anxiety worsens ADHD symptoms (narrows attention, increases distractibility)</li>
              <li>Treatment must address both conditions for optimal outcomes</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Clinical Presentation Overlaps</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Restlessness (hyperactivity vs. anxious agitation)</li>
              <li>Concentration difficulties (inattention vs. worry/rumination)</li>
              <li>Avoidance behaviours (executive dysfunction vs. anxiety avoidance)</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Distinguishing Features</h4>
            <div class="mb-3">
              <p class="mb-1"><strong>ADHD Attention Problems:</strong></p>
              <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                <li>Consistent across situations and stress levels</li>
                <li>Present since childhood</li>
                <li>Responds to stimulant medication</li>
                <li>Associated with hyperactivity/impulsivity</li>
              </ul>
            </div>
            <div>
              <p class="mb-1"><strong>Anxiety-Related Attention Problems:</strong></p>
              <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
                <li>Worsen during stressful periods</li>
                <li>May have clear triggers or onset</li>
                <li>Associated with physical anxiety symptoms</li>
                <li>Improve when anxiety is treated</li>
              </ul>
            </div>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Medication Considerations</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Stimulants may worsen anxiety in some patients</li>
              <li>Non-stimulants (atomoxetine, guanfacine) often preferred</li>
              <li>Start with lower doses and titrate slowly</li>
              <li>Consider anxiety treatment prior to or concurrent with ADHD treatment</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Depression: The Hidden Comorbidity</h3>
            <p class="mb-2"><strong>Prevalence:</strong> 15–25% of ADHD patients</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Presentation Challenges</h4>
            <p class="mb-3">Depression in ADHD patients doesn’t always include classic sadness. May present as:</p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Increased irritability and emotional sensitivity</li>
              <li>Loss of motivation for previously manageable tasks</li>
              <li>Feelings of hopelessness about ADHD management</li>
              <li>Concentration problems beyond typical ADHD symptoms</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Questions</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>“Have you lost interest in activities you used to enjoy?”</li>
              <li>“Do you feel hopeless about your ability to manage daily tasks?”</li>
              <li>“Has your mood been consistently low for weeks at a time?”</li>
              <li>“Are you sleeping and eating normally?”</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Treatment Sequencing Decisions</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li><strong>Severe depression:</strong> Often treat depression first or simultaneously</li>
              <li><strong>Mild depression:</strong> May improve with effective ADHD treatment</li>
              <li><strong>Chronic depression:</strong> Usually requires specific depression treatment</li>
              <li><strong>Situational depression:</strong> Address ADHD-related failures that triggered depression</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Learning Disabilities: Academic Complicators</h3>
            <p class="mb-2"><strong>Prevalence:</strong> 30–50% of children with ADHD</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Common Combinations</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li><strong>Dyslexia + ADHD:</strong> Reading difficulties complicated by attention problems</li>
              <li><strong>Dyscalculia + ADHD:</strong> Math learning issues with executive function deficits</li>
              <li><strong>Written expression disorders + ADHD:</strong> Writing challenges with organization problems</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Assessment Considerations</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>ADHD medication may improve attention but won’t address underlying learning differences</li>
              <li>Academic struggles may persist despite excellent symptom control</li>
              <li>Coordinate with educational testing and school interventions</li>
              <li>Consider both conditions in treatment planning</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Treatment Coordination</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Medical management of ADHD symptoms</li>
              <li>Educational interventions for specific learning disabilities</li>
              <li>Monitor how ADHD treatment affects learning</li>
              <li>Adjust expectations realistically for academic outcomes</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Autism Spectrum Disorders: Complex Interactions</h3>
            <p class="mb-2"><strong>Prevalence:</strong> 20–30% of ADHD patients may also meet ASD criteria</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Unique Considerations</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Sensory sensitivities may be exacerbated by stimulant medications</li>
              <li>Routine disruption from medication changes can be particularly difficult</li>
              <li>Social communication differences affect treatment engagement</li>
              <li>Executive function deficits may be more severe</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Medication Modifications</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Start with lower doses than typical</li>
              <li>Titrate more gradually</li>
              <li>Monitor for changes in repetitive behaviours or social engagement</li>
              <li>Consider non-stimulant options more readily</li>
              <li>Maintain predictable medication routines</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Substance Use Disorders: High-Risk Comorbidity</h3>
            <p class="mb-2"><strong>Prevalence:</strong> 2–3 times higher than general population</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Risk Factors</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Impulsivity contributing to experimentation</li>
              <li>Self-medication attempts for untreated ADHD symptoms</li>
              <li>Reduced judgment and decision-making abilities</li>
              <li>Social influences and peer pressure</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Screening and Assessment</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Use validated tools (CRAFFT for adolescents, AUDIT for adults)</li>
              <li>Ask directly about alcohol, marijuana, and stimulant use</li>
              <li>Assess patterns: frequency, quantity, consequences</li>
              <li>Screen for family history of substance use disorders</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Treatment Modifications</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Non-stimulant medications often preferred</li>
              <li>Extended-release formulations reduce abuse potential</li>
              <li>More frequent monitoring and pill counts</li>
              <li>Coordinate with addiction treatment services</li>
              <li>Consider residential treatment if severe</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Treatment Coordination Principles</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Integrated Care Approach</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Address all conditions simultaneously when possible</li>
              <li>Prioritize most severe or impairing condition</li>
              <li>Consider medication interactions and contraindications</li>
              <li>Maintain communication between all providers</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Medication Selection Hierarchy</h4>
            <p class="mb-2"><strong>First-Line Choices for Comorbid Presentations:</strong></p>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li><strong>ADHD + Anxiety:</strong> Atomoxetine or guanfacine</li>
              <li><strong>ADHD + Depression:</strong> Coordinate with antidepressant treatment</li>
              <li><strong>ADHD + Tics:</strong> Alpha-2 agonists or atomoxetine</li>
              <li><strong>ADHD + Substance Use:</strong> Non-stimulants or extended-release stimulants with monitoring</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">When to Refer for Specialist Care</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Psychiatry Referral Indicators</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Multiple medication failures</li>
              <li>Complex medication regimens</li>
              <li>Serious psychiatric symptoms (psychosis, mania, severe depression)</li>
              <li>Substance use disorders requiring specialized treatment</li>
              <li>Diagnostic uncertainty with multiple possible conditions</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Psychology Referral Indicators</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Need for cognitive-behavioural therapy</li>
              <li>Family therapy requirements</li>
              <li>Social skills training needs</li>
              <li>Academic or workplace accommodations</li>
              <li>Trauma history requiring specialized treatment</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Other Specialist Referrals</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li><strong>Neurology:</strong> Seizure disorders, significant tic disorders</li>
              <li><strong>Sleep Medicine:</strong> Suspected sleep apnoea or other sleep disorders</li>
              <li><strong>Cardiology:</strong> Family history of cardiac disease, concerning cardiac symptoms</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Managing Complex Case Expectations</h3>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Patient and Family Education</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Explain why multiple conditions often occur together</li>
              <li>Set realistic expectations for treatment timelines</li>
              <li>Discuss the need for coordinated care approaches</li>
              <li>Address stigma and misconceptions about mental health</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Treatment Timeline Adjustments</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
              <li>Complex cases typically require longer to stabilize</li>
              <li>Multiple medication trials may be necessary</li>
              <li>Behavioural interventions often essential alongside medication</li>
              <li>Regular monitoring and adjustment periods expected</li>
            </ul>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 class="text-xl font-semibold text-slate-900 mb-2">Case Study: Navigating Multiple Comorbidities</h3>
            <p class="mb-2"><strong>Alex, 17, High School Senior</strong></p>
            <p class="mb-3">Alex has ADHD (diagnosed age 8) with recent onset of panic attacks, academic decline despite medication compliance, and family concerns about marijuana use. He reports feeling overwhelmed by college preparation and has been skipping school frequently.</p>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Comorbidity Assessment</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li><strong>ADHD:</strong> Long-standing, currently treated with Concerta 54&nbsp;mg</li>
              <li><strong>Anxiety:</strong> New onset panic attacks, possibly situational</li>
              <li><strong>Possible depression:</strong> Academic decline, school avoidance, overwhelm</li>
              <li><strong>Substance use:</strong> Family concerns about marijuana, needs direct assessment</li>
            </ul>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Coordinated Treatment Approach</h4>
            <ol class="list-decimal pl-5 space-y-2 mb-3">
              <li><strong>Immediate:</strong> Assess substance use directly and impact on current symptoms</li>
              <li><strong>Short-term:</strong> Evaluate anxiety symptoms and consider treatment modifications</li>
              <li><strong>Medium-term:</strong> Coordinate with school counsellors for academic support</li>
              <li><strong>Long-term:</strong> Monitor all conditions through transition to college</li>
            </ol>

            <h4 class="text-base font-semibold text-slate-800 mb-2">Key Decisions</h4>
            <ul class="list-disc pl-5 space-y-2 marker:text-sky-600 mb-3">
              <li>Consider switching from stimulant to non-stimulant given anxiety emergence</li>
              <li>Refer for anxiety-specific therapy (CBT)</li>
              <li>Coordinate with school for academic accommodations</li>
              <li>Regular substance use monitoring</li>
              <li>Family involvement in treatment planning</li>
            </ul>

            <p class="text-slate-700">This case illustrates the complexity of adolescent ADHD with multiple emerging comorbidities requiring coordinated intervention across multiple domains.</p>
          </section>
        </article>
                  `
      },
      {
  courseId: course._id,
  title: "Communication & Crisis Management",
  duration: "25 minutes",
  description: "Learn therapeutic communication techniques, crisis intervention strategies, and relationship-building skills to improve ADHD patient outcomes while maintaining professional boundaries.",
  content: `
<article class="mx-auto px-4 py-10 text-slate-800">

  <!-- Learning Objectives -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Apply therapeutic communication techniques for ADHD populations</li>
      <li>Implement crisis intervention strategies effectively</li>
      <li>Build therapeutic relationships that support treatment success</li>
      <li>Manage challenging communication situations professionally</li>
    </ul>
  </section>

  <!-- Therapeutic Communication Foundations -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Therapeutic Communication Foundations</h3>
    <p class="mb-4">
      Effective communication with ADHD patients requires understanding how attention difficulties, executive function challenges, 
      and emotional dysregulation affect information processing and relationship building. Your communication approach significantly 
      impacts treatment adherence and outcomes.
    </p>
    <h4 class="text-base font-semibold text-slate-800 mb-2">ADHD Communication Challenges:</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Difficulty sustaining attention during lengthy explanations</li>
      <li>Problems organizing and prioritizing complex information</li>
      <li>Tendency toward emotional overwhelm with too much information</li>
      <li>History of negative interactions with healthcare providers</li>
    </ul>
  </section>

  <!-- Building Therapeutic Relationships -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Building Therapeutic Relationships</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Validation and Understanding</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Acknowledge the real challenges ADHD creates</li>
      <li>Avoid minimizing difficulties or offering quick fixes</li>
      <li>Demonstrate understanding of both practical and emotional impacts</li>
      <li>"It sounds like forgetting important deadlines isn't just frustrating - it's affecting how you see yourself at work."</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Collaboration vs. Direction</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Involve patients in treatment planning decisions</li>
      <li>Ask about patient priorities and concerns</li>
      <li>Share decision-making about medication adjustments</li>
      <li>"What's most important for us to work on first?"</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Consistency and Reliability</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Maintain predictable appointment scheduling</li>
      <li>Follow through on commitments made during sessions</li>
      <li>Provide consistent messages about treatment expectations</li>
      <li>Build trust through reliable professional presence</li>
    </ul>
  </section>

  <!-- Communication Techniques for ADHD -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Communication Techniques for ADHD</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Information Delivery Strategies</h4>
    <h4 class="text-base font-semibold text-slate-800 mb-2">Chunk and Check Method</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Present information in small segments</li>
      <li>Check understanding before proceeding</li>
      <li>Allow time for questions and clarification</li>
      <li>"Let me explain how this medication works, then I'll check if you have questions before we talk about side effects."</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Multi-Modal Communication</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Combine verbal explanations with written materials</li>
      <li>Use visual aids when helpful</li>
      <li>Provide summary handouts after sessions</li>
      <li>Send follow-up emails with key points</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Executive Function Support</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Break complex tasks into specific steps</li>
      <li>Provide written action plans with concrete instructions</li>
      <li>Help anticipate obstacles and develop solutions</li>
      <li>"If you forget your morning dose, here's exactly what to do..."</li>
    </ul>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Attention Accommodation</h4>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Keep explanations concise and focused</li>
      <li>Use natural pauses and transitions</li>
      <li>Allow for movement and fidgeting during sessions</li>
      <li>Check in frequently: "How are you following so far?"</li>
    </ul>
  </section>

  <!-- Managing Difficult Conversations -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-2">Managing Difficult Conversations</h3>

    <h4 class="text-base font-semibold text-slate-800 mb-2">Addressing Adherence Problems</h4>
    <p class="mb-2"><strong>Non-Judgmental Approach:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Explore barriers without criticism</li>
      <li>Problem-solve collaboratively</li>
      <li>Acknowledge that adherence challenges are common</li>
      <li>"Help me understand what makes it difficult to take your medication consistently."</li>
    </ul>

    <p class="mb-2"><strong>Common Adherence Barriers:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Forgetting doses due to executive function deficits</li>
      <li>Side effects affecting quality of life</li>
      <li>Feeling "not like myself" on medication</li>
      <li>Financial or insurance issues</li>
      <li>Stigma or family concerns about medication</li>
    </ul>

    <p class="mb-2"><strong>Solution-Focused Responses:</strong></p>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>"What reminders have worked for you in other situations?"</li>
      <li>"What time of day do you think would work best for you?"</li>
      <li>"Let's brainstorm some strategies that might fit your schedule."</li>
    </ul>
  </section>

  <!-- Crisis Recognition and Response -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Crisis Recognition and Response</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Identifying Crisis Situations:</h4>

  <p class="text-slate-900 mb-1"><strong>Emotional Escalation Triggers:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Academic or occupational failures</li>
    <li>Relationship conflicts or breakdowns</li>
    <li>Medication side effects significantly impacting functioning</li>
    <li>Substance use complications</li>
    <li>Major life transitions or stressors</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Warning Signs:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>Rapid mood changes or extreme emotional responses</li>
    <li>Impulsive statements about harming self or others</li>
    <li>Significant deterioration in functioning</li>
    <li>Family reports of concerning behavior changes</li>
    <li>Substance use or risky behaviours</li>
  </ul>
</section>


<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">De-escalation Strategies</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Immediate Response Principles:</h4>

  <p class="text-slate-900 mb-1"><strong>Environmental Management:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Ensure safe, private space for discussion</li>
    <li>Reduce distractions and stimulation</li>
    <li>Remove potential safety hazards if concerned</li>
    <li>Position yourself between patient and exit if needed</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Communication Approaches:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Simple, clear language: Avoid complex explanations during crisis</li>
    <li>Calm, steady tone: Your demeanour affects patient's emotional state</li>
    <li>Validation first: Acknowledge feelings before problem-solving</li>
    <li>Concrete focus: Address immediate safety and basic needs</li>
  </ul>

  <p class="text-slate-900 mb-2"><strong>Example De-escalation Dialog:</strong></p>
  <p class="text-slate-900 mb-1"><strong>Patient:</strong> "I can't handle this anymore. Everything is falling apart and nothing I try works!"</p>
  <p class="text-slate-900 mb-3"><strong>Effective Response:</strong> "I can see you're really overwhelmed right now. That makes complete sense given everything you're dealing with. You're safe here, and we're going to figure this out together. Let's start with making sure you're okay right now."</p>
  <p class="text-slate-900"><strong>Ineffective Response:</strong> "Let's think about all the strategies we discussed before and consider why they might not be working and what other options we have available..."</p>
</section>



  <!-- Suicide Risk Assessment and Management -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Suicide Risk Assessment and Management</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Risk Assessment Protocol:</h4>
  <p class="text-slate-900 mb-1"><strong>Direct Assessment Questions:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>"Are you having thoughts of hurting yourself?"</li>
    <li>"Have you thought about ways you might end your life?"</li>
    <li>"How close have you come to acting on these thoughts?"</li>
    <li>"Do you have access to ways of hurting yourself?"</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>ADHD-Specific Risk Factors:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Impulsivity may lead to rapid action on suicidal thoughts</li>
    <li>Executive function deficits impair safety planning</li>
    <li>Chronic failures and criticism affect self-esteem</li>
    <li>Comorbid depression and anxiety increase risk</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Safety Planning Elements:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Immediate safety: Remove means of self-harm</li>
    <li>Support system: Identify specific people patient can contact</li>
    <li>Crisis contacts: Provide 988 Suicide &amp; Crisis Lifeline</li>
    <li>Follow-up plan: Schedule immediate follow-up appointment</li>
    <li>Environmental safety: Arrange for supervision if needed</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Special Considerations for ADHD:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Provide written safety plans (executive function support)</li>
    <li>Include specific scripts for calling for help</li>
    <li>Consider shorter intervals between check-ins</li>
    <li>Involve family/friends in safety monitoring when appropriate</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Family Communication</h3>

  <p class="text-slate-900 mb-1"><strong>Family Education Needs:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Understanding ADHD as neurobiological condition</li>
    <li>Learning supportive vs. enabling behaviours</li>
    <li>Managing their own stress and frustration</li>
    <li>Communicating effectively with ADHD family member</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Common Family Dynamics:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Over-criticism due to frustration with symptoms</li>
    <li>Over-protection limiting independence development</li>
    <li>Inconsistent expectations and boundaries</li>
    <li>Family members with undiagnosed ADHD</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Family Session Guidelines:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Set clear agenda and time limits</li>
    <li>Focus on specific behaviours rather than character</li>
    <li>Teach effective communication strategies</li>
    <li>Address family stress and coping needs</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Professional Boundaries</h3>

  <p class="text-slate-900 mb-1"><strong>Boundary Challenges with ADHD Patients:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>May seek excessive contact due to anxiety about treatment</li>
    <li>Impulsivity may lead to inappropriate communication</li>
    <li>Difficulties understanding professional relationship limits</li>
    <li>History of problematic relationships affecting current interactions</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Maintaining Therapeutic Boundaries:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Clear communication policies: Specify when and how to contact you</li>
    <li>Consistent limits: Apply rules fairly across all patients</li>
    <li>Professional warmth: Be supportive while maintaining appropriate distance</li>
    <li>Documentation: Record boundary discussions and violations</li>
  </ul>

  <h3 class="text-xl font-semibold text-slate-900 mb-2">Crisis Documentation</h3>

  <p class="text-slate-900 mb-1"><strong>Essential Documentation Elements:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Exact quotes regarding suicidal or homicidal ideation</li>
    <li>Timeline of symptom development</li>
    <li>Risk assessment findings and reasoning</li>
    <li>Safety measures implemented</li>
    <li>Follow-up plans and timeframes</li>
    <li>Notifications made to other providers or family</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Legal Protection:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>Document decision-making process clearly</li>
    <li>Include consultation with supervisors or colleagues</li>
    <li>Record patient's understanding of safety plans</li>
    <li>Note any refusal of recommended interventions</li>
  </ul>
</section>

</article>
`
      },
      {
  courseId: course._id,
  title: "Documentation & Legal Considerations",
  duration: "25 minutes",
  description: "Master comprehensive, legally compliant clinical documentation for ADHD care, including privacy requirements, informed consent, capacity assessments, and risk management strategies to protect patients and healthcare providers.",
  content: `
<article class="mx-auto px-4 py-10 text-slate-800">
  <!-- Learning Objectives -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
    <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
    <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
      <li>Create comprehensive, legally compliant clinical documentation</li>
      <li>Understand privacy requirements and appropriate information sharing</li>
      <li>Navigate consent and capacity issues in ADHD care</li>
      <li>Implement risk management strategies for legal protection</li>
    </ul>
  </section>

  <!-- Critical Role of Clinical Documentation -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">The Critical Role of Clinical Documentation</h3>

  <p class="text-slate-900 mb-4">
    Quality documentation serves multiple essential functions: ensuring continuity of care, supporting clinical decisions, 
    meeting regulatory requirements, facilitating provider communication, and protecting both patients and healthcare professionals legally. 
    In ADHD care, documentation gains additional importance due to controlled substance use and chronic treatment requirements.
  </p>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Documentation Standards:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>Timely: Complete within 24 hours of encounter</li>
    <li>Accurate: Factual, objective, and specific</li>
    <li>Complete: All relevant clinical information included</li>
    <li>Clear: Professional language, proper grammar, logical organization</li>
    <li>Confidential: Secure storage and appropriate access controls</li>
  </ul>
</section>


  <!-- SOAP Documentation Framework -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">SOAP Documentation Framework</h3>

  <!-- Subjective -->
  <h4 class="text-base font-semibold text-slate-900 mb-2">Subjective: Patient's Voice</h4>
  <p class="text-slate-900 mb-2">Document patient-reported symptoms, concerns, and experiences using their own words when significant:</p>
  <p class="text-slate-900 mb-1"><strong>Effective Subjective Documentation:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>"Patient reports 'much better focus at work since dose increase, able to finish projects without getting distracted'"</li>
    <li>"Mother states child 'completing homework independently for first time this school year'"</li>
    <li>"Patient describes evening irritability: 'I get really snappy with my family around 7 PM when my medication wears off'"</li>
  </ul>
  <p class="text-slate-900 mb-1"><strong>Include:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Symptom changes since last visit</li>
    <li>Medication effects and side effects</li>
    <li>Functional improvements or concerns</li>
    <li>Family or collateral observations</li>
    <li>Patient questions or concerns</li>
  </ul>

  <!-- Objective -->
  <h4 class="text-base font-semibold text-slate-900 mb-2">Objective: Clinical Observations</h4>
  <p class="text-slate-900 mb-2">Document your observations, assessment findings, and measurable data:</p>
  <p class="text-slate-900 mb-1"><strong>Essential Objective Elements:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Vital signs and any changes from baseline</li>
    <li>Mental status examination findings</li>
    <li>Behavioural observations during session</li>
    <li>Standardized assessment tool scores</li>
    <li>Physical examination findings if conducted</li>
  </ul>
  <p class="text-slate-900 mb-4"><strong>Example:</strong> "Alert, cooperative, good eye contact maintained throughout session. No observable fidgeting or restlessness (marked change from baseline presentation). Speech normal rate and volume. ADHD Rating Scale total score 24 (down from baseline 42). Vital signs: BP 118/76, HR 88 (baseline BP 110/70, HR 76). Weight 68.2 kg (baseline 69.1 kg)."</p>

  <!-- Assessment -->
  <h4 class="text-base font-semibold text-slate-900 mb-2">Assessment: Clinical Judgment</h4>
  <p class="text-slate-900 mb-2">Synthesize subjective and objective information into clinical impressions:</p>
  <p class="text-slate-900 mb-1"><strong>Comprehensive Assessment Documentation:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Current symptom status and treatment response</li>
    <li>Side effect evaluation and management</li>
    <li>Functional improvement assessment</li>
    <li>Any emerging concerns or changes</li>
    <li>Clinical reasoning for treatment decisions</li>
  </ul>
  <p class="text-slate-900 mb-4"><strong>Example:</strong> "Positive response to Concerta 36mg daily with significant improvement in attention and hyperactivity symptoms as evidenced by patient/family report and standardized rating scale improvement. Mild appetite suppression and slight sleep onset delay noted but manageable and not significantly impacting functioning. Minimal weight loss within normal variation. No concerning side effects present."</p>

  <!-- Plan -->
  <h4 class="text-base font-semibold text-slate-900 mb-2">Plan: Treatment Decisions</h4>
  <p class="text-slate-900 mb-2">Document specific plans with rationale:</p>
  <p class="text-slate-900 mb-1"><strong>Plan Documentation Elements:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Medication decisions (continue, adjust, change)</li>
    <li>Monitoring schedule and parameters</li>
    <li>Patient education provided</li>
    <li>Follow-up timing and focus</li>
    <li>Referrals or consultations arranged</li>
  </ul>
  <p class="text-slate-900"><strong>Example:</strong> "Continue Concerta 36mg daily given excellent response and minimal side effects. Provided education about maintaining adequate nutrition during reduced appetite periods. Follow-up in 6 weeks to monitor continued effectiveness and growth parameters. Patient instructed to contact office immediately if concerning symptoms develop."</p>
</section>



  <!-- Privacy and Confidentiality -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Privacy and Confidentiality</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">HIPAA Requirements in ADHD Care</h4>

  <p class="text-slate-900 mb-1"><strong>Protected Health Information (PHI):</strong> All individually identifiable health information including:</p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Demographic data and contact information</li>
    <li>Medical history and current symptoms</li>
    <li>Treatment plans and medication information</li>
    <li>Assessment results and clinical notes</li>
    <li>Payment and insurance information</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Minimum Necessary Standard:</strong> Share only information needed for specific purposes:</p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>School communication: Educational relevant information only</li>
    <li>Insurance authorization: Treatment necessity documentation</li>
    <li>Provider consultation: Clinical information relevant to consultation purpose</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Permitted Disclosures:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black text-slate-900">
    <li>Treatment, Payment, Operations: Routine healthcare functions</li>
    <li>Patient Authorization: Specific written consent</li>
    <li>Legal Requirements: Court orders, mandatory reporting</li>
    <li>Emergency Situations: Immediate safety threats</li>
  </ul>
</section>


  <!-- Consent and Capacity Issues -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Consent and Capacity Issues</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Informed Consent Elements:</h4>

  <p class="text-slate-900 mb-1"><strong>Essential Information to Discuss:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Nature of ADHD as chronic condition requiring ongoing management</li>
    <li>Proposed treatment options with benefits and risks</li>
    <li>Alternative treatments available</li>
    <li>Consequences of no treatment</li>
    <li>Long-term medication considerations</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Capacity Assessment: Evaluate patient's ability to:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Understand relevant information about treatment</li>
    <li>Appreciate how information applies to their situation</li>
    <li>Reason through treatment options and consequences</li>
    <li>Communicate their treatment decision</li>
  </ul>

  <p class="text-slate-900"><strong>Documentation Example:</strong> "Discussed risks and benefits of stimulant medication including common side effects (appetite suppression, sleep difficulties) and rare but serious risks (cardiac effects). Patient demonstrates clear understanding of need for ongoing monitoring and follow-up care. All questions answered satisfactorily. Patient verbalizes understanding and consents to treatment plan."</p>
</section>


  <!-- Special Populations and Consent -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Special Populations and Consent</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Adolescent Patients:</h4>

  <p class="text-slate-900 mb-1"><strong>State Law Variations:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Some states allow adolescent consent for mental health treatment</li>
    <li>Others require parental involvement for all treatment decisions</li>
    <li>Age of consent varies by state (typically 14-18 years)</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Confidentiality Agreements:</strong> Establish clear understanding with adolescents and families about:</p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>What information will be shared routinely</li>
    <li>What information may be kept confidential</li>
    <li>Circumstances requiring breach of confidentiality (safety concerns)</li>
  </ul>

  <p class="text-slate-900"><strong>Documentation:</strong> "Discussed confidentiality limits with patient and mother present. Patient understands that medication effects, appointment compliance, and general progress will be shared with mother. Sensitive topics (peer relationships, minor academic struggles) will be kept confidential unless safety concerns arise. Both patient and mother verbalize understanding of these agreements."</p>
</section>




  <!-- Controlled Substance Documentation -->
  <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-4">Controlled Substance Documentation</h3>

  <!-- Enhanced Documentation Requirements -->
  <h4 class="text-lg font-semibold text-slate-900 mb-2">Enhanced Documentation Requirements</h4>
  <p class="text-slate-900 font-medium">Medical Necessity: Clearly document:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Specific ADHD symptoms warranting controlled substance use</li>
    <li>Functional impairment caused by symptoms</li>
    <li>Previous treatment attempts and responses</li>
    <li>Why non-controlled alternatives are insufficient</li>
  </ul>

  <p class="text-slate-900 font-medium">Prescription Monitoring: Document:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Prescription dates, quantities, and duration</li>
    <li>Patient understanding of storage and disposal requirements</li>
    <li>Any lost or stolen medication reports</li>
    <li>Early refill requests and clinical assessment</li>
  </ul>

  <p class="text-slate-900 font-medium">Risk Assessment: Regular documentation of:</p>
  <ul class="list-disc pl-5 space-y-2 mb-6 text-slate-900 marker:text-black">
    <li>Substance use history and current screening</li>
    <li>Family history of substance use disorders</li>
    <li>Signs of misuse, abuse, or diversion</li>
    <li>Adherence to treatment agreements</li>
  </ul>

  <!-- Risk Management and Legal Protection -->
  <h4 class="text-lg font-semibold text-slate-900 mb-2">Risk Management and Legal Protection</h4>

  <p class="text-slate-900 font-medium">High-Risk Situations:</p>
  <p class="text-slate-900">Treatment Complications: When problems arise, document:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Timeline of problem development</li>
    <li>Clinical assessment and differential diagnosis</li>
    <li>Interventions attempted and outcomes</li>
    <li>Consultations obtained and recommendations</li>
    <li>Patient understanding and response to interventions</li>
  </ul>

  <p class="text-slate-900">Non-Adherent Patients: Document:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Education provided about risks of non-adherence</li>
    <li>Patient's stated understanding of recommendations</li>
    <li>Barriers to adherence and attempted solutions</li>
    <li>Clinical consequences of continued non-adherence</li>
  </ul>

  <p class="text-slate-900">Emergency Situations:</p>
  <ul class="list-disc pl-5 space-y-2 mb-6 text-slate-900 marker:text-black">
    <li>Exact circumstances leading to emergency</li>
    <li>Clinical assessment and decision-making process</li>
    <li>Actions taken and rationale</li>
    <li>Notifications made to other providers</li>
    <li>Follow-up plans implemented</li>
  </ul>

  <!-- Quality Documentation Practices -->
  <h4 class="text-lg font-semibold text-slate-900 mb-2">Quality Documentation Practices</h4>
  <p class="text-slate-900 font-medium">Self-Assessment Questions:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Would another provider understand the patient's status from my documentation?</li>
    <li>Have I provided sufficient detail to support clinical decisions?</li>
    <li>Is my reasoning for treatment changes clear?</li>
    <li>Have I documented all safety concerns and interventions?</li>
  </ul>

  <p class="text-slate-900 font-medium">Common Documentation Errors to Avoid:</p>
  <ul class="list-disc pl-5 space-y-2 mb-6 text-slate-900 marker:text-black">
    <li>Vague statements ("patient doing well," "some side effects")</li>
    <li>Delayed documentation leading to memory errors</li>
    <li>Copying previous notes without current assessment</li>
    <li>Inadequate detail for complex decisions</li>
    <li>Missing medication quantities or instructions</li>
  </ul>

  <!-- Electronic Health Records Considerations -->
  <h4 class="text-lg font-semibold text-slate-900 mb-2">Electronic Health Records Considerations</h4>
  <p class="text-slate-900 font-medium">Security Requirements:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Strong password protection and regular changes</li>
    <li>Automatic logoff after inactivity</li>
    <li>Encrypted transmission of patient information</li>
    <li>Limited access to authorized personnel only</li>
  </ul>

  <p class="text-slate-900 font-medium">Documentation Efficiency:</p>
  <ul class="list-disc pl-5 space-y-2 mb-6 text-slate-900 marker:text-black">
    <li>Use templates for routine assessments</li>
    <li>Develop standard phrases for common situations</li>
    <li>Avoid excessive copy-forward of previous notes</li>
    <li>Ensure templates don't compromise individualized care</li>
  </ul>

  <!-- Legal Consultation and Resources -->
  <h4 class="text-lg font-semibold text-slate-900 mb-2">Legal Consultation and Resources</h4>
  <p class="text-slate-900 font-medium">When to Seek Legal Guidance:</p>
  <ul class="list-disc pl-5 space-y-2 mb-3 text-slate-900 marker:text-black">
    <li>Subpoenas or court orders for records</li>
    <li>Complex consent situations</li>
    <li>Suspected abuse or neglect reporting</li>
    <li>Challenging custody or divorce situations</li>
    <li>Professional liability concerns</li>
  </ul>

  <p class="text-slate-900 font-medium">Professional Resources:</p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 marker:text-black">
    <li>Institutional legal counsel</li>
    <li>Professional liability insurance providers</li>
    <li>Professional nursing organizations</li>
    <li>State nursing boards for scope of practice questions</li>
  </ul>
</section>


</article>
`
      },
      {
        courseId: course._id,
        title: "Professional Excellence & Career Development",
        duration: "20 minutes",
        description: "Build an evidence-based career in ADHD care with lifelong learning, quality improvement, strong professional networks, and clear advancement pathways—while maintaining your well-being.",
        content: `
      <article class="mx-auto px-4 py-10 text-slate-800">
        <!-- Learning Objectives -->
        <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
          <h3 class="text-xl font-semibold text-slate-900 mb-3">Learning Objectives</h3>
          <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
            <li>Develop strategies for maintaining ADHD care competency</li>
            <li>Implement quality improvement in clinical practice</li>
            <li>Build professional networks supporting ongoing learning</li>
            <li>Plan career advancement in ADHD specialization</li>
          </ul>
        </section>

        <!-- Commitment to Lifelong Learning -->
        <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
          <h3 class="text-xl font-semibold text-slate-900 mb-2">Commitment to Lifelong Learning</h3>
          <p class="mb-4">
            ADHD research and treatments evolve rapidly. Staying current with evidence-based practices improves outcomes and professional satisfaction.
            Effective specialists pair clinical expertise with continuous learning and systematic quality improvement.
          </p>
          <h4 class="text-base font-semibold text-slate-800 mb-2">Professional Development Goals</h4>
          <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
            <li>Maintain current knowledge of ADHD research and treatments</li>
            <li>Develop expertise in specialized areas of interest</li>
            <li>Contribute to practice improvement and advocacy</li>
            <li>Build relationships that support growth</li>
          </ul>
        </section>

        <!-- Staying Evidence-Based -->
        <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
       <h2 class="text-xl font-bold text-black mb-4">Staying Evidence-Based</h2>

  <!-- Professional Journals -->
  <div class="mb-4">
    <h3 class="text-lg font-semibold text-black mb-2">Professional Journals:</h3>
    <ul class="list-disc list-inside text-black space-y-1">
      <li><span class="font-medium">Journal of Attention Disorders:</span> Specialized ADHD research</li>
      <li><span class="font-medium">Journal of the American Academy of Child and Adolescent Psychiatry:</span> Pediatric mental health focus</li>
      <li><span class="font-medium">Clinical Child and Family Psychology Review:</span> Evidence-based interventions</li>
    </ul>
  </div>

  <!-- Clinical Guidelines -->
  <div class="mb-4">
    <h3 class="text-lg font-semibold text-black mb-2">Clinical Guidelines:</h3>
    <ul class="list-disc list-inside text-black space-y-1">
      <li>American Academy of Paediatrics ADHD Guidelines</li>
      <li>American Academy of Child and Adolescent Psychiatry Practice Parameters</li>
      <li>European ADHD Guidelines Group recommendations</li>
    </ul>
  </div>

  <!-- Professional Organizations -->
  <div>
    <h3 class="text-lg font-semibold text-black mb-2">Professional Organizations:</h3>
    <ul class="list-disc list-inside text-black space-y-1">
      <li><span class="font-medium">CHADD (Children and Adults with ADHD):</span> Education and advocacy</li>
      <li><span class="font-medium">American Psychiatric Nurses Association:</span> Professional development</li>
      <li><span class="font-medium">International Society for Research in Child and Adolescent Psychopathology:</span> Research focus</li>
    </ul>
  </div>

          <h4 class="text-base font-semibold text-slate-800 mt-4 mb-2">Evaluating New Research</h4>
          <ul class="list-disc pl-5 space-y-2 marker:text-sky-600">
            <li><strong>Study Quality:</strong> Sample size, design, duration, replication</li>
            <li><strong>Clinical Relevance:</strong> Fit for your patient population</li>
            <li><strong>Effect Size:</strong> Meaningful vs. merely significant</li>
            <li><strong>Implementation:</strong> Practicality and resources required</li>
          </ul>
        </section>

        <!-- Quality Improvement in Practice -->
      <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Quality Improvement in Practice</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Meaningful Outcome Measures:</h4>

  <p class="text-slate-900 mb-1"><strong>Clinical Outcomes:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Standardized symptom rating scale improvements</li>
    <li>Functional gains in academic/occupational/social domains</li>
    <li>Quality of life measures</li>
    <li>Patient and family satisfaction scores</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Process Measures:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Adherence to evidence-based assessment protocols</li>
    <li>Medication monitoring frequency and completeness</li>
    <li>Time from referral to treatment initiation</li>
    <li>Coordination effectiveness with other providers</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Safety Measures:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>Side effect monitoring compliance</li>
    <li>Serious adverse event rates</li>
    <li>Emergency department visits related to treatment</li>
    <li>Patient safety incident reporting</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Improvement Methodology:</h4>

  <p class="text-slate-900 mb-1"><strong>Plan-Do-Study-Act (PDSA) Cycles:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-4 text-slate-900">
    <li>1.&nbsp;Plan: Identify improvement opportunity and intervention</li>
    <li>2.&nbsp;Do: Implement change on small scale</li>
    <li>3.&nbsp;Study: Evaluate results and learn from experience</li>
    <li>4.&nbsp;Act: Adopt, adapt, or abandon based on findings</li>
  </ul>

  <p class="text-slate-900"><strong>Example QI Project:</strong> Problem: Patients frequently miss medication doses Intervention: Implement smartphone reminder app system Measurement: Adherence rates before and after intervention Results: 40% improvement in daily adherence Action: Scale successful intervention to all patients</p>
</section>




        <!-- Professional Networking and Mentorship -->
       <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Professional Networking and Mentorship</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Building Professional Relationships:</h4>

  <p class="text-slate-900 mb-1"><strong>Internal Networks:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Psychiatrists and prescribing providers</li>
    <li>Psychology and social work colleagues</li>
    <li>Educational professionals and school personnel</li>
    <li>Healthcare administration and quality teams</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>External Networks:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Professional association members</li>
    <li>Conference contacts and speakers</li>
    <li>Online professional communities</li>
    <li>Continuing education participants</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Mentorship Opportunities:</h4>

  <p class="text-slate-900 mb-1"><strong>Finding Mentors:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Experienced ADHD specialists</li>
    <li>Professional development advisors</li>
    <li>Career advancement guides</li>
    <li>Research and publication mentors</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Becoming a Mentor:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Guide new nurses entering ADHD care</li>
    <li>Share expertise through teaching opportunities</li>
    <li>Participate in professional development programs</li>
    <li>Contribute to practice guidelines and standards</li>
  </ul>
</section>

<!-- Career Advancement Pathways -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-2">Career Advancement Pathways</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Specialization Options:</h4>
  
  <p class="text-slate-900 mb-1"><strong>Clinical Specializations:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Paediatric ADHD expertise</li>
    <li>Adult ADHD specialization</li>
    <li>Comorbidity management focus</li>
    <li>Crisis intervention and emergency care</li>
  </ul>
  
  <p class="text-slate-900 mb-1"><strong>Advanced Practice Roles:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Psychiatric Nurse Practitioner programs</li>
    <li>Clinical Nurse Specialist positions</li>
    <li>Nurse Educator roles</li>
    <li>Quality Improvement leadership</li>
  </ul>
  
  <h4 class="text-base font-semibold text-slate-900 mb-2">Certification and Credentialing:</h4>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Psychiatric-Mental Health Nursing certification</li>
    <li>ADHD coaching credentials</li>
    <li>Telehealth competency certification</li>
    <li>Quality improvement certifications</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Leadership Opportunities:</h4>
  
  <p class="text-slate-900 mb-1"><strong>Organizational Leadership:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Quality improvement committee participation</li>
    <li>Policy development and implementation</li>
    <li>Staff education and training programs</li>
    <li>Interdisciplinary team leadership</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Professional Leadership:</strong></p>
  <ul class="list-disc pl-5 space-y-2 marker:text-black mb-3 text-slate-900">
    <li>Professional organization involvement</li>
    <li>Conference presentation and speaking</li>
    <li>Publication and research participation</li>
    <li>Advocacy and public education</li>
  </ul>
</section>



        <!-- Section 1: Innovation and Research -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-4">Innovation and Research Participation</h3>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Practice Innovation:</h4>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Develop new assessment or intervention approaches</li>
    <li>Implement technology solutions for patient care</li>
    <li>Create patient education materials</li>
    <li>Design service delivery improvements</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Research Participation:</h4>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Clinical trial participation</li>
    <li>Quality improvement research</li>
    <li>Patient outcome studies</li>
    <li>Service delivery research</li>
  </ul>

  <h4 class="text-base font-semibold text-slate-900 mb-2">Knowledge Sharing:</h4>
  <ul class="list-disc pl-5 space-y-2 text-slate-900">
    <li>Present innovations at conferences</li>
    <li>Publish practice improvements in professional journals</li>
    <li>Share expertise through professional networks</li>
    <li>Mentor others in implementing improvements</li>
  </ul>
</section>

<!-- Section 2: Professional Well-being -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-4">Maintaining Professional Well-being</h3>

  <p class="font-semibold text-slate-900 mb-1">Preventing Burnout:</p>
  <p class="text-slate-900 mb-1"><strong>Risk Factors in ADHD Care:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Complexity of cases and frequent crises</li>
    <li>Emotional demands of patient interactions</li>
    <li>Administrative burden and documentation requirements</li>
    <li>Challenging family dynamics and system barriers</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Protective Strategies:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Professional boundaries: Reasonable limits on availability and contact</li>
    <li>Team support: Collaborative approach to complex cases</li>
    <li>Regular supervision: Consultation for challenging situations</li>
    <li>Continuing education: Maintain competence and confidence</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Self-Care Practices:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900">
    <li>Regular time off and vacation use</li>
    <li>Professional development activities</li>
    <li>Physical health maintenance</li>
    <li>Personal interests and relationships outside work</li>
  </ul>
</section>

<!-- Section 3: Future Directions & Development Plan -->
<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
  <h3 class="text-xl font-semibold text-slate-900 mb-4">Future Directions in ADHD Care</h3>

  <p class="text-slate-900 mb-1"><strong>Emerging Trends:</strong></p>

  <p class="text-slate-900 mb-1">Technology Integration:</p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Digital therapeutics and apps</li>
    <li>Remote monitoring devices</li>
    <li>Artificial intelligence assessment tools</li>
    <li>Virtual reality training programs</li>
  </ul>

  <p class="text-slate-900 mb-1">Treatment Innovations:</p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>New medication formulations and delivery systems</li>
    <li>Precision medicine approaches</li>
    <li>Combination therapy protocols</li>
    <li>Non-pharmacological interventions</li>
  </ul>

  <p class="text-slate-900 mb-1">Service Delivery Evolution:</p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Expanded telehealth capabilities</li>
    <li>Integrated care models</li>
    <li>Collaborative care approaches</li>
    <li>Community-based interventions</li>
  </ul>

  <p class="text-slate-900 mb-1">Preparing for Change:</p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-6">
    <li>Stay informed about emerging technologies</li>
    <li>Develop comfort with new service delivery methods</li>
    <li>Maintain flexibility in practice approaches</li>
    <li>Continue learning about innovative interventions</li>
  </ul>
</section>
 <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">

  <h3 class="text-xl font-semibold text-slate-900 mb-4">Creating Your Professional Development Plan</h3>

  <p class="text-slate-900 mb-1"><strong>Assessment Questions:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>What aspects of ADHD care most interest you?</li>
    <li>What skills do you want to develop further?</li>
    <li>What career goals do you want to pursue?</li>
    <li>What barriers might prevent your professional growth?</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Action Planning:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900 mb-3">
    <li>Short-term (6 months): Specific learning goals and activities</li>
    <li>Medium-term (1-2 years): Skill development and experience goals</li>
    <li>Long-term (3-5 years): Career advancement and specialization targets</li>
  </ul>

  <p class="text-slate-900 mb-1"><strong>Resource Allocation:</strong></p>
  <ul class="list-disc pl-5 space-y-2 text-slate-900">
    <li>Time for continuing education and professional development</li>
    <li>Financial investment in training and certification</li>
    <li>Professional relationship development</li>
    <li>Quality improvement project participation</li>
  </ul>
</section>


      </article>
      `
      }
    ]);


    // Map helpers by title for readability
    const modByTitle = Object.fromEntries(modules.map(m => [m.title, m]));
    const M1 = modByTitle["ADHD Fundamentals & Neurobiology"];
    const M2 = modByTitle["ADHD Medications & Pharmacology"];
    const M3 = modByTitle["Patient Assessment & Telehealth Monitoring"];
    const M4 = modByTitle["Managing Side Effects & Crisis Intervention"];
    const M5 = modByTitle["Comorbid Conditions & Complex Cases"];
    const M6 = modByTitle["Communication & Crisis Management"];
    const M7 = modByTitle["Documentation & Legal Considerations"];
    const M8 = modByTitle["Professional Excellence & Career Development"];


    // 4) Insert Questions (use inserted module ObjectIds)
    const questionsData = [
      // ---- Module 1
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "What percentage of children globally are affected by ADHD?",
        options: { a: "2-3%", b: "5-7%", c: "8-10%", d: "10-12%" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which neurotransmitters are primarily implicated in ADHD?",
        options: {
          a: "Serotonin and GABA",
          b: "Dopamine and norepinephrine",
          c: "Acetylcholine and glutamate",
          d: "Serotonin and dopamine"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "How many core symptom domains define ADHD?",
        options: { a: "2", b: "3", c: "4", d: "5" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Cortical maturation in ADHD is typically delayed by:",
        options: {
          a: "6 months to 1 year",
          b: "1-2 years",
          c: "2-3 years",
          d: "3-4 years"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which condition can mimic ADHD inattentive symptoms?",
        options: {
          a: "Bipolar disorder",
          b: "Anxiety disorders",
          c: "Schizophrenia",
          d: "Personality disorders"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Emma's case primarily illustrates",
        options: {
          a: "Hyperactive presentation",
          b: "Inattentive presentation often missed in females",
          c: "Combined presentation",
          d: "Comorbid anxiety"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "ADHD symptoms must be present before what age for diagnosis?",
        options: { a: "Age 5", b: "Age 7", c: "Age 12", d: "Age 16" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "The prefrontal cortex in ADHD shows:",
        options: {
          a: "Accelerated development",
          b: "Normal development",
          c: "Delayed maturation",
          d: "Abnormal structure only"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which is NOT a core inattentive symptom?",
        options: {
          a: "Difficulty organizing tasks",
          b: "Easily distracted",
          c: "Talks excessively",
          d: "Loses necessary items"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "ADHD heritability is approximately:",
        options: { a: "30-40%", b: "50-60%", c: "70-80%", d: "90-95%" },
        correctOption: "c"
      },

      // ---- Module 2
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which medication provides the longest duration of action?",
        options: { a: "Ritalin IR", b: "Adderall XR", c: "Vyvanse", d: "Dexedrine IR" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "What makes Vyvanse abuse-resistant?",
        options: {
          a: "Bad taste",
          b: "Requires metabolic activation (prodrug)",
          c: "Immediate side effects if abused",
          d: "Very expensive"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Atomoxetine typically takes how long to reach full therapeutic effect?",
        options: { a: "1-2 weeks", b: "2-3 weeks", c: "4-6 weeks", d: "8-10 weeks" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which monitoring parameter is most critical for paediatric patients on stimulants?",
        options: { a: "Liver function", b: "Growth parameters", c: "Kidney function", d: "Blood glucose" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Marcus's case demonstrates",
        options: {
          a: "Treatment failure",
          b: "Need for non-stimulant medication",
          c: "Successful optimization with extended-release formulation",
          d: "Requirement for medication discontinuation"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Rebound hypertension is a risk with abrupt discontinuation of:",
        options: { a: "Stimulants", b: "Atomoxetine", c: "Alpha-2 agonists", d: "All ADHD medications" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "The black box warning for atomoxetine relates to:",
        options: { a: "Cardiovascular effects", b: "Liver toxicity", c: "Suicidal ideation", d: "Growth suppression" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Appetite suppression is best managed by:",
        options: {
          a: "Stopping medication",
          b: "Strategic meal timing and nutritious choices",
          c: "Adding appetite stimulants",
          d: "Reducing dose significantly"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "How often should stable patients on ADHD medication be monitored?",
        options: { a: "Monthly", b: "Every 2 months", c: "Every 3 months", d: "Every 6 months" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which medication is particularly helpful for emotional regulation?",
        options: { a: "Methylphenidate", b: "Amphetamines", c: "Guanfacine", d: "Atomoxetine" },
        correctOption: "c"
      },

      // ---- Module 3
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Effective assessment should focus on:",
        options: {
          a: "Symptom scores only",
          b: "Side effects only",
          c: "Both symptom improvement and functional outcomes",
          d: "Family concerns only"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "The ADHD Rating Scale contains:",
        options: { a: "15 items", b: "18 items", c: "21 items", d: "24 items" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Pre-session preparation should include:",
        options: { a: "Starting fresh each time", b: "Reviewing patterns across multiple visits", c: "Focusing only on current visit", d: "Avoiding previous documentation" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Telehealth assessment requires:",
        options: { a: "Standard in-person techniques only", b: "Modified approaches for technology limitations", c: "Avoiding difficult topics", d: "Shorter sessions" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Cultural competency includes:",
        options: { a: "Treating all patients identically", b: "Recognizing cultural variations in presentation and communication", c: "Avoiding cultural discussions", d: "Using only English materials" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "The CGI Improvement Scale measures:",
        options: { a: "Current symptom severity", b: "Change from baseline", c: "Functional impairment", d: "Side effect severity" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Red flags requiring additional information include:",
        options: { a: "Gradual improvement", b: "Stable functioning", c: "Significant discrepancies between reports", d: "Expected side effects" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Functional assessment should evaluate:",
        options: { a: "Symptoms only", b: "Multiple life domains including academic, social, and daily living", c: "Family relationships only", d: "Academic performance exclusively" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Assessment documentation should be:",
        options: { a: "General and brief", b: "Specific and actionable", c: "Focused only on problems", d: "Identical for all patients" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Collateral information is:",
        options: { a: "Unnecessary for adults", b: "Valuable across all age groups for comprehensive assessment", c: "Only needed for children", d: "Less important than self-report" },
        correctOption: "b"
      },
      // ---- Module 4
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Appetite suppression affects approximately what percentage of patients on stimulants?",
        options: { a: "40-50%", b: "60-70%", c: "70-80%", d: "90-95%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Rebound irritability typically occurs:",
        options: { a: "In the morning before medication", b: "8-12 hours after medication dose", c: "Only with certain medications", d: "Randomly throughout the day" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Which cardiac symptom requires immediate medical attention?",
        options: { a: "Heart rate of 95 bpm", b: "Mild palpitations with exercise", c: "Sustained heart rate >120 bpm at rest", d: "Blood pressure of 125/80 mmHg" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Stimulant-induced mania may include:",
        options: { a: "Mild mood improvement", b: "Dramatically decreased need for sleep", c: "Slightly increased energy", d: "Better academic performance" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Sarah's case illustrates:",
        options: { a: "Normal medication side effects", b: "Need for dose reduction", c: "Possible stimulant-induced mania requiring emergency intervention", d: "Expected college adjustment difficulties" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Direct assessment of suicidal ideation:",
        options: { a: "Increases suicide risk", b: "Should be avoided by nurses", c: "Does not increase risk and provides essential information", d: "Is only appropriate in emergency settings" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Weight loss requiring escalation in children is:",
        options: { a: "Any weight loss", b: ">2% weight loss", c: ">5% weight loss", d: ">10% weight loss" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Crisis intervention for ADHD patients should use:",
        options: { a: "Complex explanations", b: "Multiple choices simultaneously", c: "Simple, clear language and structure", d: "Lengthy reasoning" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Sleep onset insomnia is best initially managed by:",
        options: { a: "Adding sleep medication", b: "Stopping ADHD medication", c: "Earlier medication timing and sleep hygiene", d: "Increasing ADHD medication dose" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Psychiatric emergencies include:",
        options: { a: "Mild appetite changes", b: "Slight sleep difficulties", c: "New hallucinations or delusions", d: "Temporary mood changes" },
        correctOption: "c"
      },
      // ---- Module 5
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "What percentage of ADHD patients have at least one comorbid condition?",
        options: { a: "30-40%", b: "50-60%", c: "60-80%", d: "90-95%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Anxiety disorders affect approximately what percentage of ADHD patients?",
        options: { a: "10-15%", b: "25-35%", c: "45-55%", d: "65-75%" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "When both ADHD and severe depression are present:",
        options: { a: "Always treat ADHD first", b: "Always treat depression first", c: "Treatment sequencing requires careful clinical assessment", d: "Treat both simultaneously in all cases" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Learning disabilities occur in what percentage of children with ADHD?",
        options: { a: "10-20%", b: "20-30%", c: "30-50%", d: "60-70%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "For ADHD patients with autism spectrum disorders:",
        options: { a: "Use standard medication protocols", b: "Start with higher doses for better effect", c: "Start with lower doses and titrate gradually", d: "Avoid medication entirely" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Substance use disorders in ADHD patients occur:",
        options: { a: "At the same rate as general population", b: "2-3 times more frequently", c: "Less frequently than general population", d: "Only in severe ADHD cases" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Alex's case demonstrates:",
        options: { a: "Simple ADHD requiring dose increase", b: "Complex multiple comorbidities requiring coordinated care", c: "Normal adolescent adjustment", d: "Primary substance use disorder" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Psychiatry referral should be considered for:",
        options: { a: "All ADHD patients", b: "Patients with multiple medication failures or complex symptoms", c: "Only patients with psychotic symptoms", d: "First-time patients only" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "The CRAFFT questionnaire screens for:",
        options: { a: "Depression", b: "Anxiety", c: "Substance use in adolescents", d: "ADHD symptoms" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Complex comorbid cases typically require:",
        options: { a: "Standard treatment timelines", b: "Longer stabilization periods and coordinated care", c: "Single-provider management", d: "Medication-only approaches" },
        correctOption: "b"
      },

      // ---- Module 6
      {
  courseId: course._id,
  moduleId: M6._id,
  question: "Effective communication with ADHD patients should:",
  options: {
    a: "Use complex medical terminology",
    b: "Provide all information simultaneously",
    c: "Accommodate attention and processing differences",
    d: "Focus only on problems needing correction"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "The \"chunk and check\" method involves:",
  options: {
    a: "Providing all information at once",
    b: "Breaking information into segments with understanding checks",
    c: "Only using written materials",
    d: "Avoiding detailed explanations"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "When a patient says \"I can't handle this anymore,\" the best initial response is:",
  options: {
    a: "Immediate problem-solving",
    b: "Listing available resources",
    c: "Validation and emotional support",
    d: "Medication adjustment discussion"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "Direct questioning about suicidal thoughts:",
  options: {
    a: "Increases suicide risk",
    b: "Should only be done by psychiatrists",
    c: "Does not increase risk and provides essential information",
    d: "Is inappropriate for nurse-led sessions"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "ADHD-specific suicide risk factors include:",
  options: {
    a: "Only medication side effects",
    b: "Impulsivity and executive function deficits",
    c: "Better academic performance",
    d: "Strong family relationships"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "Safety planning for ADHD patients should be:",
  options: {
    a: "Abstract and flexible",
    b: "Concrete and written with specific steps",
    c: "Identical to other populations",
    d: "Avoided due to executive function deficits"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "Family education should address:",
  options: {
    a: "Only medication information",
    b: "ADHD as a neurobiological condition and supportive strategies",
    c: "Why the patient needs to \"try harder\"",
    d: "Punishment-based behavior management"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "Professional boundaries with ADHD patients require:",
  options: {
    a: "Complete emotional distance",
    b: "Unlimited availability and contact",
    c: "Clear, consistent limits with professional warmth",
    d: "Avoiding all contact outside sessions"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "Crisis documentation must include:",
  options: {
    a: "General impressions only",
    b: "Exact quotes and specific risk assessment findings",
    c: "Only positive patient statements",
    d: "Family interpretations of events"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M6._id,
  question: "De-escalation during crisis should use:",
  options: {
    a: "Complex explanations of treatment options",
    b: "Multiple choices to consider",
    c: "Simple, clear language focused on immediate safety",
    d: "Detailed analysis of problems"
  },
  correctOption: "c"
},

// ---- Module 7
{
  courseId: course._id,
  moduleId: M7._id,
  question: "The SOAP format stands for:",
  options: {
    a: "Symptoms, Observations, Analysis, Procedures",
    b: "Subjective, Objective, Assessment, Plan",
    c: "Summary, Opinion, Action, Progress",
    d: "Signs, Outcomes, Activities, Problems"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Clinical documentation should be completed within:",
  options: {
    a: "8 hours",
    b: "12 hours",
    c: "24 hours",
    d: "48 hours"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "The minimum necessary standard requires:",
  options: {
    a: "Sharing all available information",
    b: "Providing as little information as possible",
    c: "Sharing only information needed for specific purposes",
    d: "Never sharing patient information"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Informed consent must include:",
  options: {
    a: "Only medication benefits",
    b: "Risks, benefits, alternatives, and consequences of no treatment",
    c: "Only serious side effects",
    d: "Provider preferences only"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Capacity assessment evaluates ability to:",
  options: {
    a: "Pay for treatment",
    b: "Understand, appreciate, reason, and communicate decisions",
    c: "Follow all recommendations perfectly",
    d: "Attend regular appointments"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Controlled substance documentation requires:",
  options: {
    a: "Standard medication notes only",
    b: "Enhanced documentation of medical necessity and monitoring",
    c: "No special requirements",
    d: "Only prescription dates"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "When treatment complications occur:",
  options: {
    a: "Minimize documentation to avoid legal issues",
    b: "Document thoroughly including assessment and interventions",
    c: "Only document successful outcomes",
    d: "Wait for resolution before documenting"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Adolescent confidentiality should be:",
  options: {
    a: "Complete in all circumstances",
    b: "Managed according to state laws and safety considerations",
    c: "Never allowed",
    d: "Determined solely by parents"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Quality documentation should be:",
  options: {
    a: "Brief and vague",
    b: "Comprehensive enough for another provider to understand care",
    c: "Limited to patient complaints only",
    d: "Focused only on positive outcomes"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M7._id,
  question: "Electronic health record security requires:",
  options: {
    a: "No special precautions",
    b: "Password protection and encrypted transmission",
    c: "Public access for transparency",
    d: "Unlimited sharing capabilities"
  },
  correctOption: "b"
},

// ---- Module 8

{
  courseId: course._id,
  moduleId: M8._id,
  question: "Professional excellence in ADHD care requires:",
  options: {
    a: "Initial training only",
    b: "Continuous learning and adaptation to new evidence",
    c: "Following only traditional approaches",
    d: "Avoiding research findings"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Quality improvement should focus on:",
  options: {
    a: "Clinical outcomes only",
    b: "Provider convenience only",
    c: "Meaningful outcomes including patient satisfaction",
    d: "Administrative requirements only"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "CHADD stands for:",
  options: {
    a: "Centre for ADHD Health Development",
    b: "Children and Adults with ADHD",
    c: "Clinical ADHD Health Assessment Division",
    d: "Comprehensive ADHD Care Health Department"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "PDSA cycles are used for:",
  options: {
    a: "Patient assessment",
    b: "Medication monitoring",
    c: "Quality improvement methodology",
    d: "Documentation requirements"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Professional networking should include:",
  options: {
    a: "Only nursing colleagues",
    b: "Only physicians",
    c: "Interdisciplinary team members",
    d: "No networking needed"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Burnout prevention strategies include:",
  options: {
    a: "Working longer hours",
    b: "Avoiding continuing education",
    c: "Professional boundaries and team support",
    d: "Isolation from colleagues"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Career advancement opportunities in ADHD care include:",
  options: {
    a: "Clinical specialization only",
    b: "Advanced practice roles only",
    c: "Multiple pathways including leadership and education",
    d: "No advancement possible"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Research participation benefits:",
  options: {
    a: "Only researchers",
    b: "Only patients",
    c: "Both clinical practice improvement and patient outcomes",
    d: "Only academic institutions"
  },
  correctOption: "c"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Future ADHD care trends include:",
  options: {
    a: "Return to traditional methods only",
    b: "Technology integration and innovative treatments",
    c: "Reduced treatment options",
    d: "Elimination of medication treatment"
  },
  correctOption: "b"
},
{
  courseId: course._id,
  moduleId: M8._id,
  question: "Professional development planning should be:",
  options: {
    a: "Vague and general",
    b: "Specific with short, medium, and long-term goals",
    c: "Focused only on immediate needs",
    d: "Unnecessary for experienced nurses"
  },
  correctOption: "b"
}
    ];

    await CourseQuestion.insertMany(questionsData);
    console.log("✅ Seed complete: course, modules, questions inserted.");

  } catch (err) {
    console.error("❌ Error seeding:", err);
  }
}



(async()=>{
    await seedCourseModulesQuestions();
})();



const err = (res, code, message, extra={}) => res.status(code).json({ ok:false, message, ...extra });


exports.getCourse = async (req, res) => {
  try {
    const {_id} =  req.user;
    const course = await Course.findOne().sort({ createdAt: 1 });
    const courseId  = course._id;
    if (!course) return err(res, 404, "Course not found");
    const modules = await CourseModule.find({ courseId })
      .select("_id title alias duration content createdAt description")
      .sort({ createdAt: 1 })

    const moduleIds = modules.map(m=>m._id)
    const userCourse =  await getCourseSubscription(_id,courseId,moduleIds)
    const {courseId:courseinfo,progress} =  userCourse
    const coursemodules = progress.map(({ status, moduleId }) => ({
      status,
      ...moduleId, 
    }));

    return res.json({ success: true, data:{courseinfo,coursemodules} });

  } catch (e) {
    return err(res, 400, e.message);
  }
};


exports.getModule = async (req, res) => {
  try {
    const {moduleId } = req.params;
    // get module that belongs to this course
    const mod = await CourseModule.findOne({ _id: moduleId })
      .select("_id title duration content")
      .lean();

    if (!mod) return err(res, 404, "Module not found for this course");
    return res.json({ ok: true, data: { module:mod} });
  } catch (e) {
    return err(res, 400, e.message);
  }
};


exports.getQuestions = async (req, res) => {
  try {
    const {moduleId } = req.params;
    const qs = await CourseQuestion.find({moduleId })
      .select("_id question options")
      .sort({ createdAt: 1 })
      .lean();
    return res.json({ ok: true, data: { Questions:qs } });
  } catch (e) {
    return err(res, 400, e.message);
  }
};


exports.submitAssement = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { moduleId } = req.params;
    const answers = req.body.answers;

    if (!moduleId || !Types.ObjectId.isValid(moduleId)) {
      return res.status(400).json({ message: 'Invalid or missing moduleId' });
    }

    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({
        message: "Invalid 'answers' payload: expected an object keyed by questionId with values 'a'|'b'|'c'|'d'",
        example: { "64f...abc": "a", "64f...def": "c" }
      });
    }

    // TODO: Fetch all questions for this module
    const questions = await CourseQuestion.find({ moduleId }).lean();
    if (!questions.length) {
      return res.status(404).json({ message: 'No questions found for this module' });
    }

    // TODO: Build per-question results and compute score
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const results = questions.map((q) => {
      const qid = String(q._id);
      // Accept key as string id
      const selected = answers[qid];

      // Validate selected option
      const isValidSelection = ['a', 'b', 'c', 'd'].includes(selected);
      let isCorrect = false;

      if (selected == null || selected === '') {
        unansweredCount += 1;
      } else if (!isValidSelection) {
        incorrectCount += 1;
      } else {
        isCorrect = selected === q.correctOption;
        if (isCorrect) correctCount += 1;
        else incorrectCount += 1;
      }

      return {
        questionId: qid,
        question: q.question,
        selectedOption: selected ?? null,
        correctOption: q.correctOption,
        isCorrect
      };

    });

    const isPass = questions.length === correctCount
    //user pass then updgrade course

    let finalResult = {
      status: isPass ? "passed" : "failed",
      comment:
        isPass
          ? "Excellent! You answered all questions correctly. Great job!"
          : `You got ${correctCount} out of ${questions.length} correct. Keep practicing and you'll get there!`
    };

    if(isPass){
      let moduleupgrademessage = await completeCurrentAndGoNext(userId,moduleId);
      console.log(moduleupgrademessage);
      if(!moduleupgrademessage.success){
         finalResult = {
          status:  "failed",
          comment: moduleupgrademessage.message
        }
      }
    }

    return res.status(200).json({
      message: 'Assessment evaluated successfully',
      data: {
        ...finalResult
      },
    });
  } catch (err) {
    console.error('submitAssement error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};