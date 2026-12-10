const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { email, feedback } = req.body;
    const { data, error } = await req.supabase
      .from('feedback')
      .insert([{ email, feedback, user_id: req.user.id }])
      .select()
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
