const express = require('express');
const { validateFeedbackPayload } = require('../validators');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { error: validationError, value } = validateFeedbackPayload(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { data, error } = await req.supabase
      .from('feedback')
      .insert([{ email: value.email, feedback: value.feedback, user_id: req.user.id }])
      .select('id, email, feedback, created_at')
      .single();

    if (error) {
      console.error('Error submitting feedback:', error.message);
      return res.status(500).json({ error: error.message });
    }

    res.json({ feed: data });
  } catch (error) {
    console.error('Error submitting feedback:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
