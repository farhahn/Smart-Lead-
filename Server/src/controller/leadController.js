import axios from 'axios';
import Lead from '../models/Lead.js';

export const processLeads = async (req, res) => {
  try {
    const { names } = req.body;

    if (!Array.isArray(names) || names.length === 0) {
      return res.status(400).json({ error: 'Please provide a non-empty array of names' });
    }

    const enrichedLeads = await Promise.all(
      names.map(async (name) => {
        try {
          const response = await axios.get(`https://api.nationalize.io?name=${encodeURIComponent(name.trim())}`);
          const data = response.data;

          if (!data.country?.length) {
            return {
              name: data.name,
              country: 'Unknown',
              probability: 0,
              status: 'To Check'
            };
          }

          const top = data.country[0];
          const status = top.probability > 0.6 ? 'Verified' : 'To Check';

          const lead = new Lead({
            name: data.name,
            country: top.country_id,
            probability: top.probability,
            status
          });

          await lead.save();
          return lead;
        } catch (apiError) {
          console.error(`Error enriching ${name}:`, apiError.message);
          return {
            name,
            country: 'Error',
            probability: 0,
            status: 'To Check'
          };
        }
      })
    );

    res.status(201).json(enrichedLeads);
  } catch (error) {
    console.error('Process leads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
};