const router = require("express").Router();
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", async (req, res) => {
  try { res.json(await Event.find().sort({ date: 1 })); }
  catch (err) { res.status(500).json({ message: "Could not load events", error: err.message }); }
});
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, time, venue, category, capacity } = req.body;
    const event = await Event.create({ title, description, date, time, venue, category, capacity, createdBy: req.user.id });
    res.status(201).json(event);
  } catch (err) { res.status(400).json({ message: "Could not create event", error: err.message }); }
});
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) { res.status(400).json({ message: "Could not update event", error: err.message }); }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: "Event deleted" });
  } catch (err) { res.status(500).json({ message: "Could not delete event", error: err.message }); }
});
module.exports = router;
