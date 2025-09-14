import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Navbar } from './Components/Navbar/Navbar';
import { LoginSignup } from './Pages/LoginSignup';
import { Home } from './Pages/Home';
import { ContactUs } from './Pages/ContactUs';
import { Cart } from './Pages/Cart';
import { Footer } from './Components/Footer/Footer';
import { HomeCategory } from './Pages/HomeCategory';
import { Product } from './Pages/Product';
import ReturnRefundPolicy from "./Pages/ReturnRefundPolicy";
import Loader from './Components/Loader/Loader';
import Checkout from './Components/Checkout/Checkout'; // ✅ Import your Checkout component
import { OAuthSuccess } from './Pages/OAuthSuccess';
import PaymentSuccess from './Pages/PaymentSuccess';
import PaymentFailure from './Pages/PaymentFailure';
import Orders from './Pages/Orders';


function App() {
  const [isLoading, setIsLoading] = useState(true);
  

  // ✅ Loader effect
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const res = await fetch("http://localhost:4000/allproducts");
        await res.json();
        setTimeout(() => setIsLoading(false), 800);
      } catch (err) {
        console.error("Loader failed to fetch data", err);
        setIsLoading(false);
      }
    };

    if (
      performance.navigation.type === 1 ||
      performance.getEntriesByType("navigation")[0]?.type === "reload"
    ) {
      fetchInitialData();
    } else {
      setIsLoading(false);
    }
  }, []);

  // ✅ Easebuzz script injection
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://ebz-static.s3.ap-south-1.amazonaws.com/easecheckout/v2.0.0/easebuzz-checkout-v2.min.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // cleanup if component unmounts
      document.body.removeChild(script);
    };
  }, []);

  return (
    <BrowserRouter>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <Routes>
            <Route path='/' element={<Home />} />
            <Route
              path='/sweets'
              element={<HomeCategory banner="/images/banner_mens.png" category="sweets" />}
            />
            <Route
              path='/snacks'
              element={<HomeCategory banner="/images/banner_women.png" category="snacks" />}
            />
            <Route
              path='/bakery'
              element={<HomeCategory banner="/images/banner_kids.png" category="bakery" />}
            />
            <Route path='product' element={<Product />}>
              <Route path=':productId' element={<Product />} />
            </Route>
            <Route path='/contact' element={<ContactUs />} />
            <Route path='/cart' element={<Cart />} />
            <Route path='/login' element={<LoginSignup />} />
            <Route path='/checkout' element={<Checkout />} /> {/* ✅ New route added */}
            <Route path='/checkout/:productId' element={<Checkout />} /> {/* Optional: For Buy Now */}
            <Route path="/oauth-success" element={<OAuthSuccess />} />
            <Route path="/refund_returns" element={<ReturnRefundPolicy />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
<Route path="/payment-failure" element={<PaymentFailure />} />
<Route path="/orders" element={<Orders />} />

          </Routes>

          <Footer />

          <div className="whatsapp-float-wrapper">
            <div className="whatsapp-label">For Bulk Orders</div>
            <a
              href="https://wa.me/916380326587"
              className="whatsapp-float"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="/images/whatsapp_icon.png"
                alt="Chat on WhatsApp"
                className="whatsapp-icon"
              />
            </a>
          </div>
        </>
      )}
    </BrowserRouter>
  );
}

export default App;
