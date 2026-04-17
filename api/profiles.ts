import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

interface ElderlyProfile {
  id: string;
  name: string;
  age: string;
  gender: string;
  location: string;
  familyContact: string;
  appetite: string;
  mood: string;
  mobility: string;
  sleepQuality: string;
  lonelinessScore: number;
  notes: string;
  risk: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

const PROFILES_FILE = path.join(process.cwd(), 'backend', 'data', 'profiles.json');

const loadProfiles = (): ElderlyProfile[] => {
  try {
    if (!fs.existsSync(PROFILES_FILE)) {
      return [];
    }
    const data = fs.readFileSync(PROFILES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading profiles:', error);
    return [];
  }
};

const saveProfiles = (profiles: ElderlyProfile[]): void => {
  try {
    const dir = path.dirname(PROFILES_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2));
  } catch (error) {
    console.error('Error saving profiles:', error);
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // Get all profiles or filter by familyContact
    const profiles = loadProfiles();
    const { familyContact } = req.query;

    if (familyContact && typeof familyContact === 'string') {
      const filtered = profiles.filter(profile =>
        profile.familyContact.trim().toLowerCase() === familyContact.trim().toLowerCase()
      );
      return res.status(200).json(filtered);
    }

    return res.status(200).json(profiles);

  } else if (req.method === 'POST') {
    // Create new profile
    try {
      const profileData = req.body;
      const profiles = loadProfiles();

      const newProfile: ElderlyProfile = {
        id: Date.now().toString(),
        name: profileData.name,
        age: profileData.age,
        gender: profileData.gender || 'Female',
        location: profileData.location,
        familyContact: profileData.familyContact,
        appetite: profileData.appetite || 'Good',
        mood: profileData.mood || 'Neutral',
        mobility: profileData.mobility || 'Stable',
        sleepQuality: profileData.sleepQuality || 'Good',
        lonelinessScore: parseInt(profileData.lonelinessScore) || 10,
        notes: profileData.notes || '',
        risk: 'Low', // Default risk level
        createdAt: new Date().toISOString()
      };

      profiles.push(newProfile);
      saveProfiles(profiles);

      res.status(201).json(newProfile);
    } catch (error) {
      console.error('Error creating profile:', error);
      res.status(500).json({ error: 'Failed to create profile' });
    }

  } else if (req.method === 'PUT') {
    // Update existing profile
    try {
      const { id } = req.query;
      const profileData = req.body;
      const profiles = loadProfiles();

      const profileIndex = profiles.findIndex(profile => profile.id === id);
      if (profileIndex === -1) {
        return res.status(404).json({ error: 'Profile not found' });
      }

      const updatedProfile: ElderlyProfile = {
        ...profiles[profileIndex],
        name: profileData.name,
        age: profileData.age,
        gender: profileData.gender || profiles[profileIndex].gender,
        location: profileData.location,
        familyContact: profileData.familyContact,
        appetite: profileData.appetite || profiles[profileIndex].appetite,
        mood: profileData.mood || profiles[profileIndex].mood,
        mobility: profileData.mobility || profiles[profileIndex].mobility,
        sleepQuality: profileData.sleepQuality || profiles[profileIndex].sleepQuality,
        lonelinessScore: parseInt(profileData.lonelinessScore) || profiles[profileIndex].lonelinessScore,
        notes: profileData.notes || profiles[profileIndex].notes
      };

      profiles[profileIndex] = updatedProfile;
      saveProfiles(profiles);

      res.status(200).json(updatedProfile);
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }

  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}