import { Routes, Route } from "react-router-dom";

import NavBar from "./layout/NavBar.jsx";

import Home from "./pages/Home/Home.jsx";
import About from "./pages/About/About.jsx";
import HowItWork from "./pages/How-It-Works/HowItWork.jsx";
import Faqs from "./pages/Faqs/Faqs.jsx";

import User from "./pages/User/User.jsx";

import AllEvents from "./pages/Events/AllEvents.jsx";
import EventRsvp from "./pages/Rsvp/EventRsvp.jsx";

import CreateEvent from "./pages/Create-Event/CreateEvent.jsx";
import MyEvents from "./pages/Create-Event/MyEvents.jsx";
import NewEvent from "./pages/Create-Event/NewEvent.jsx";
import UpdateEvent from "./pages/Create-Event/UpdateEvent.jsx";

import Rsvp from "./pages/Rsvp/Rsvps.jsx";
import UpdateRsvp from "./pages/Rsvp/UpdateRsvp.jsx";
import UserRsvps from "./pages/Rsvp/UserRsvps.jsx";

import { ToastContainer } from "react-toastify";


function App() {
  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <NavBar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWork />} />
          <Route path="/faqs" element={<Faqs />} />

          <Route path="/:userSlug" element={<User />} />

          <Route path="/events" element={<AllEvents />} />
          <Route path="/:userSlug/events/:slug" element={<EventRsvp />} />

          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/:userSlug/my-events" element={<MyEvents />} />
          <Route path="/:userSlug/my-events/:slug" element={<NewEvent />} />
          <Route path="/:userSlug/my-events/:slug/edit" element={<UpdateEvent />}/>

          <Route path="/:userSlug/events/:slug/rsvp" element={<Rsvp />} />
          <Route path="/:userSlug/rsvps" element={<UserRsvps />} />
          <Route path="/rsvp/edit/:slug" element={<UpdateRsvp />} />
        </Routes>
      </main>
      <ToastContainer
        position="bottom-center"
        autoClose={5000}
        hideProgressBar={true}
        newestOnTop={false}
      />
    </div>
  );
}

export default App
