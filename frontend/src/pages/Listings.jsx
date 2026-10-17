import { useEffect, useState } from "react";
import { Link, useLocation  } from "react-router-dom";
import api from "../api/axios";
import "./Listing.css";
const Listings = () => {
  const [listings, setListings] = useState([]);
  const [showTax, setShowTax] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
    const location = useLocation();
  // 🔹 fetch listings
  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get("/listings");
        setListings(res.data);
        setSelectedCategory("");
      } catch (err) {
        console.error(err);
      }

    };
    fetchListings();
  }, [location]);

  const handleCategoryClick = async (category) => {
    try {
      setSelectedCategory(category);

      const res = await api.get(`/listings/category/${category}`);

      setListings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* FILTER BAR */}
      <div className="filters">
        {[
          { icon: "fa-fire", label: "Trending" },
          { icon: "fa-bed", label: "Rooms" },
          { icon: "fa-mountain-city", label: "Iconic cities" },
          { icon: "fa-mountain", label: "Mountains" },
          { icon: "fa-fort-awesome", label: "Castles" },
          { icon: "fa-person-swimming", label: "Amazing pools" },
          { icon: "fa-campground", label: "Camping" },
          { icon: "fa-cow", label: "Farms" },
          { icon: "fa-snowman", label: "Arctic pools" },
          { icon: "fa-igloo", label: "Dome" },
          { icon: "fa-sailboat", label: "Boat house" },
        ].map((f) => (
          <div className={`filter ${selectedCategory === f.label ? "active" : ""
            }`} key={f.label}
             onClick={() => handleCategoryClick(f.label)}>
            <div>
              <i className={`fa-solid ${f.icon}`}></i>
            </div>
            <p>{f.label}</p>
          </div>
        ))}

        {/* TAX TOGGLE */}
        <div className="tax-toggle">
          <div className="form-check-reverse form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={showTax}
              onChange={() => setShowTax(!showTax)}
            />
            <label className="form-check-label">
              Display total after taxes
            </label>
          </div>
        </div>
      </div>

      {/* LISTINGS */}
      <div className="row mt-3">
        {listings.length === 0 && (
          <div className="col-12">
            <div className="alert alert-info">
              No listings found for this category yet.
            </div>
          </div>
        )}

        {listings.map((listing) => (
          <div className="col-12 col-md-6 col-lg-3 mb-4" key={listing._id}>
            <div className="card listing-card h-100">
              <Link to={`/listings/${listing._id}`} className="listing-link">
                <img
                  src={listing.image?.url}
                  className="card-img-top"
                  alt="listing"
                />
              </Link>

              <div className="card-body">
                <p className="card-text">
                  <b>{listing.title}</b>
                  <br />
                  ₹{listing.price?.toLocaleString("en-IN")}/night
                  {showTax && (
                    <i className="tax-info">&nbsp;+18% GST</i>
                  )}
                </p>

                <div className="d-flex justify-content-center">
                  <Link
                    to={`/listings/${listing._id}`}
                    className="btn btn-primary"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Listings;
