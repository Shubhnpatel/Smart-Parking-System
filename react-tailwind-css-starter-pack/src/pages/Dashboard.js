import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "materialize-css/dist/css/materialize.min.css";

const Dashboard = () => {
  const { token, logout, timeLeft } = useContext(AuthContext);
  const navigate = useNavigate();

  const [selectedLocation, setSelectedLocation] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [ocrBookedSlots, setOcrBookedSlots] = useState([]);


  const locations = [
    "TP Parking",
    "Behind BEL",
    "Gandhi Road Parking",
    "Clock Tower - Hostel Road Parking",
    "Btw Arch and BioTech Building",
    "Hospital-Dental College Road",
  ];

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  useEffect(() => {
    if (!selectedLocation || !startTime || !endTime) return;

    const fetchSlots = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:5000/api/parking?location=${selectedLocation}&start=${startTime}&end=${endTime}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const now = new Date();

        const updatedSlots = res.data.map((slot) => {
          if (slot.endTime) {
            const [endHour, endMin] = slot.endTime.split(":");
            const slotEndDateTime = new Date();
            slotEndDateTime.setHours(parseInt(endHour), parseInt(endMin), 0, 0);

            if (slotEndDateTime < now) {
              return {
                ...slot,
                isBooked: false,
                bookedBy: null,
                startTime: null,
                endTime: null,
              };
            }
          }
          return slot;
        });

        setSlots(updatedSlots);
      } catch (error) {
        console.error("Error fetching slots", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [selectedLocation, startTime, endTime, token]);

  useEffect(() => {
    if (timeLeft === 0) {
      logout(navigate);
    }
  }, [timeLeft, logout, navigate]);

  const handleBooking = async () => {
    if (!selectedSlot) {
      alert("Please select a slot");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/api/parking/book",
        {
          location: selectedLocation,
          slotNumber: selectedSlot,
          startTime,
          endTime,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Slot booked successfully!");
      setBookingDetails({
        location: selectedLocation,
        slotNumber: selectedSlot,
        startTime,
        endTime,
      });

      setSlots((prev) =>
        prev.map((s) =>
          s.slotNumber === parseInt(selectedSlot) ? { ...s, isBooked: true } : s
        )
      );
    } catch (error) {
      alert(
        "Booking failed: " + (error.response?.data?.message || "Server error")
      );
    }
  };

  useEffect(() => {
    const fetchOCRSlots = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/ocr/slots");
        const ocrSlots = res.data;
  
        // Extract slot numbers that are booked by OCR
        const bookedByOCR = ocrSlots
          .filter((slot) => slot.isBooked)
          .map((slot) => slot.slotNumber);
  
        setOcrBookedSlots(bookedByOCR);
        console.log("Booked By ocr ",bookedByOCR);
      } catch (error) {
        console.error("Error fetching OCR slot status:", error);
      }
    };
  
    fetchOCRSlots(); // Initial fetch
    const interval = setInterval(fetchOCRSlots, 20000); // 20 seconds
    return () => clearInterval(interval);
  }, []);
  

  const vacantSlots = slots.filter((slot) => !slot.isBooked);
  return (
    <div className="container" style={{ marginTop: "50px" }}>
      <div className="row">
        {/* Left Booking Form */}
        <div className="col s12 m6">
          <div className="card-panel z-depth-4">
            <h5 className="center-align">Book a Parking Slot</h5>
            <p className="center-align">
              Session expires in: <strong>{timeLeft} sec</strong>
            </p>
            <button className="btn red w-full" onClick={() => logout(navigate)}>
              Logout
            </button>

            <div className="input-field">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="browser-default"
              >
                <option value="">Choose location</option>
                {locations.map((loc, index) => (
                  <option key={index} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-field">
              <input
                type="time"
                id="start-time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
              <label htmlFor="start-time" className="active">
                Start Time
              </label>
            </div>
            <div className="input-field">
              <input
                type="time"
                id="end-time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
              <label htmlFor="end-time" className="active">
                End Time
              </label>
            </div>

            <div className="input-field">
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                disabled={loading || vacantSlots.length === 0}
                className="browser-default"
              >
                <option value="">
                  {loading ? "Loading slots..." : "Choose a slot"}
                </option>
                {vacantSlots.length > 0 ? (
                  vacantSlots.map((slot) => (
                    <option key={slot.slotNumber} value={slot.slotNumber}>
                      Slot {slot.slotNumber}
                    </option>
                  ))
                ) : (
                  <option disabled>No slots available</option>
                )}
              </select>
            </div>

            <button
              className="btn-large blue darken-2 w-full"
              onClick={handleBooking}
              disabled={!selectedSlot || loading}
            >
              Book Slot
            </button>

            {bookingDetails && (
              <div
                className="card-panel green lighten-4"
                style={{ marginTop: "20px" }}
              >
                <h6 className="center-align">
                  <strong>Booking Confirmed!</strong>
                </h6>
                <p>
                  <strong>Location:</strong> {bookingDetails.location}
                </p>
                <p>
                  <strong>Slot Number:</strong> {bookingDetails.slotNumber}
                </p>
                <p>
                  <strong>Time:</strong> {bookingDetails.startTime} -{" "}
                  {bookingDetails.endTime}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Grid Display */}
        <div className="col s12 m6">
          <div className="card-panel z-depth-4">
            <h6 className="center-align">
              <strong>Vacant Slots for {selectedLocation || "..."}</strong>
            </h6>

            {/* Legend */}
            <div className="center-align" style={{ marginBottom: "10px" }}>
              <span style={{ marginRight: "10px", color: "green" }}>
                🟩 Vacant
              </span>
              <span style={{ marginRight: "10px", color: "purple" }}>
                🟪 OCR Vacant
              </span>
            </div>

            <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(30px, 1fr))",
    gap: "10px",
    marginTop: "20px",
    justifyContent: "center",
  }}
>
  {slots.filter((slot) => !slot.isBooked).map((slot) => (
    <div
      key={slot.slotNumber}
      style={{
        width: "30px",
        height: "30px",
        backgroundColor: ocrBookedSlots.includes(slot.slotNumber)
          ? "purple"
          : "green",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "4px",
        fontSize: "12px",
      }}
      title={`Slot ${slot.slotNumber}`}
    >
      {slot.slotNumber}
    </div>
  ))}
  {slots.filter((slot) => !slot.isBooked).length === 0 && (
    <p className="center-align" style={{ gridColumn: "1 / -1" }}>
      No vacant slots available.
    </p>
  )}
</div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
