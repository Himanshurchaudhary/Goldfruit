import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("order");
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (!orderId) return;
    let tries = 0;
    const timer = setInterval(async () => {
      tries++;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/my/${orderId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` },
        });
        const data = await res.json();
        if (data?.order?.paymentStatus === "Paid") {
          setStatus("paid");
          clearInterval(timer);
        }
      } catch {}
      // Webhook thoda late aa sakta hai, isliye ~30 sec tak check karein
      if (tries >= 10) {
        setStatus("pending");
        clearInterval(timer);
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [orderId]);

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      {status === "checking" && <p>Payment confirm ho raha hai…</p>}
      {status === "paid" && (
        <>
          <h2>Payment successful!</h2>
          <button onClick={() => navigate("/user/userDashboard")}>My Orders</button>
        </>
      )}
      {status === "pending" && (
        <p>Payment abhi confirm nahi hua. Thodi der mein My Orders mein check karein.</p>
      )}
    </div>
  );
}