import axiosInstance from '../services/axiosInstance';
import Cookies from 'js-cookie';


// export const reportAdsConversion = async(paymentData) => {
//     try{
//       await fetch('https://www.google-analytics.com/mp/collect?measurement_id=G-5GJT88LVDZ&api_secret=kCVgoZfMTmuCSakhGuZn8Q', 
//       {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         client_id: "555.123",
//         events: [{
//           name: "purchase",
//           params: {
//             transaction_id: paymentData?.sessionId,
//             value: paymentData?.amountCents / 100,
//             currency: paymentData?.currency
//           }
//         }]
//       })
//     });
//     }catch(error){
//       console.error(`Trigger GA4 after payment Err:${error}`)
//     }
// }


export const reportAdsConversion2 = async (paymentData) => {

  console.log("aariv****");
  console.log(paymentData);
  
  const amount = Math.round((paymentData?.amountCents ?? 0) / 100);
  if (!amount || !paymentData?.sessionId) return;

  try {
    await axiosInstance.post('/ga/purchase', 
      { transaction_id: paymentData.sessionId,
        value: amount,
        currency: paymentData.currency || 'AUD' }
      )
    console.error('GA4 S2S hitt successfully:');
  } catch (err) {
    console.error('GA4 S2S error:', err);
  }
};



export const reportAdsConversion = async (paymentData) => {
  console.log("aariv****");
  console.log(paymentData);

  const amount = Math.round((paymentData?.amountCents ?? 0) / 100);
  if (!amount || !paymentData?.sessionId) return;

  const gaCookie = Cookies.get('_ga');
  let client_id;

  if (gaCookie) {
    const parts = gaCookie.split('.');
    client_id = parts.slice(-2).join('.');
  }

  try {
    await axiosInstance.post('/ga/purchase', {
      transaction_id: paymentData.sessionId,
      value: amount,
      currency: paymentData.currency || 'AUD',
      client_id: client_id // <-- Send client_id explicitly
    });

    console.log('GA4 S2S hit successfully:');
  } catch (err) {
    console.error('GA4 S2S error:', err);
  }
};