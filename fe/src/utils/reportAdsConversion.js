
export const reportAdsConversion = async(paymentData) => {
    try{
      await fetch('https://www.google-analytics.com/mp/collect?measurement_id=G-5GJT88LVDZ&api_secret=kCVgoZfMTmuCSakhGuZn8Q', 
      {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: "555.123",
        events: [{
          name: "purchase",
          params: {
            transaction_id: paymentData?.sessionId,
            value: paymentData?.amountCents / 100,
            currency: paymentData?.currency
          }
        }]
      })
    });
    }catch(error){
      console.error(`Trigger GA4 after payment Err:${error}`)
    }
}




