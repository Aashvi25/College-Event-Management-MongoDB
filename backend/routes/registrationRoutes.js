const router = require("express").Router();
const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/auth");

router.post("/:eventId", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can register" });
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const count = await Registration.countDocuments({ event: event._id });
    if (count >= event.capacity) return res.status(400).json({ message: "Event capacity is full" });
    const registration = await Registration.create({ student: req.user.id, event: event._id });
    res.status(201).json({ message: "Successfully registered", registration });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Already registered for this event" });
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});
router.get("/my", protect, async (req, res) => {
  try { res.json(await Registration.find({ student: req.user.id }).populate("event").sort({ createdAt: -1 })); }
  catch (err) { res.status(500).json({ message: "Could not load your registrations", error: err.message }); }
});
router.get("/event/:eventId", protect, adminOnly, async (req, res) => {
  try {
    res.json(await Registration.find({ event: req.params.eventId }).populate("student", "name email").populate("event", "title date"));
  } catch (err) { res.status(500).json({ message: "Could not load participants", error: err.message }); }
});
module.exports = router;
