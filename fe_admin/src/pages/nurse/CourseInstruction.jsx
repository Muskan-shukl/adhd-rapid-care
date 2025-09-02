const CourseInstruction = () => {
  return (
    <>
        <section className="text-center lg:ml-auto w-full lg:w-auto mt-3">
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-3 md:p-4">
                <div className="flex items-start gap-3 mb-4">
                <svg
                    className="h-6 w-6 text-blue-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                    d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    />
                    <path
                    d="M12 8h.01M11 11h1v5h1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    />
                </svg>
                <h2 className="text-xl md:text-2xl font-semibold text-gray-900">
                    Instructions
                </h2>
                </div>

                <p className="text-gray-600 text-left">
                You can complete the course at your own pace with no time limits on any
                module. You’re free to stop and resume whenever you like. However, you
                must answer <span className="font-bold">all 10 questions correctly</span> 
                at the end of each module before moving to the next one.
                </p>
            </div>
        </section>
    </>
  )
}

export default CourseInstruction