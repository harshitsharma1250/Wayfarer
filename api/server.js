import express from 'express';
import cors from 'cors';
import imageDownloader from 'image-downloader';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadsDir = __dirname + '/uploads';
fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.use('/uploads', express.static(uploadsDir));
app.use(cors({ origin: true }));
app.use(express.json());

// ---------------------------------------------------------------------------
// Demo mode: no database, no login. Everything lives in memory and resets
// when the server restarts. Every request acts as the demo user below.
// ---------------------------------------------------------------------------
const DEMO_USER = { _id: 'demo-user', name: 'Demo User', email: 'demo@example.com' };

const places = [
    {
        _id: 'place-1',
        owner: DEMO_USER._id,
        title: 'Cozy Courtyard Home',
        address: '12 Sample Street, Sample City',
        photos: [
            'https://picsum.photos/seed/aangan1/800/600',
            'https://picsum.photos/seed/aangan2/800/600',
            'https://picsum.photos/seed/aangan3/800/600',
        ],
        description: 'A quiet home with a sunny courtyard, perfect for a relaxed getaway.',
        perks: ['wifi', 'parking', 'tv'],
        extraInfo: 'Sample listing for demo purposes.',
        checkIn: 12,
        checkOut: 10,
        maxGuests: 4,
        price: 80,
    },
    {
        _id: 'place-2',
        owner: DEMO_USER._id,
        title: 'Hilltop Retreat',
        address: '45 Example Road, Sample Town',
        photos: ['https://picsum.photos/seed/aangan4/800/600'],
        description: 'Wake up to mountain views in this peaceful hilltop stay.',
        perks: ['wifi', 'pets'],
        extraInfo: 'Sample listing for demo purposes.',
        checkIn: 14,
        checkOut: 11,
        maxGuests: 2,
        price: 120,
    },
    {
        _id: 'place-3',
        owner: 'someone-else',
        title: 'City Centre Apartment',
        address: '7 Placeholder Avenue, Sample City',
        photos: ['https://picsum.photos/seed/aangan5/800/600'],
        description: 'Compact apartment close to everything.',
        perks: ['wifi', 'radio'],
        extraInfo: 'Sample listing for demo purposes.',
        checkIn: 13,
        checkOut: 10,
        maxGuests: 3,
        price: 65,
    },
];

const bookings = [
    {
        _id: 'booking-1',
        place: 'place-3',
        user: DEMO_USER._id,
        checkIn: '2030-01-10',
        checkOut: '2030-01-13',
        numberOfGuests: 2,
        name: DEMO_USER.name,
        phone: '000-000-0000',
        price: 195,
    },
];

// ---- auth (bypassed) -------------------------------------------------------
app.get('/profile', (req, res) => res.json(DEMO_USER));
app.post('/register', (req, res) => res.status(201).json(DEMO_USER));
app.post('/login', (req, res) =>
    res.json({ success: true, message: 'Login bypassed (demo mode)', user: DEMO_USER })
);
app.post('/logout', (req, res) => res.json(true));

// ---- uploads ---------------------------------------------------------------
app.post('/upload-by-link', async (req, res) => {
    const { link } = req.body;
    if (!link || (!link.startsWith('http://') && !link.startsWith('https://'))) {
        return res.status(400).json({ error: 'Invalid URL. Must start with http:// or https://' });
    }
    const newName = 'photo' + Date.now() + '.jpg';
    try {
        await imageDownloader.image({ url: link, dest: uploadsDir + '/' + newName });
        res.json(newName);
    } catch (error) {
        console.error('Download error:', error.message);
        res.status(500).json({ error: 'Could not download image' });
    }
});

const photosMiddleware = multer({ dest: uploadsDir });
app.post('/upload', photosMiddleware.array('photos', 100), (req, res) => {
    if (!req.files) {
        return res.status(400).json({ error: 'No files uploaded' });
    }
    try {
        const uploadedFiles = req.files.map(({ path, originalname }) => {
            const parts = originalname.split('.');
            const ext = parts[parts.length - 1];
            const newPath = path + '.' + ext;
            fs.renameSync(path, newPath);
            return newPath.replace(/\\/g, '/').split('/').pop();
        });
        res.json(uploadedFiles);
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// ---- places ----------------------------------------------------------------
const placeFields = (b) => ({
    title: b.title,
    address: b.address,
    photos: b.addedPhotos,
    description: b.description,
    perks: b.perks,
    extraInfo: b.extraInfo,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    maxGuests: b.maxGuests,
    price: b.price,
});

app.post('/places', (req, res) => {
    const place = { _id: randomUUID(), owner: DEMO_USER._id, ...placeFields(req.body) };
    places.push(place);
    res.json(place);
});

app.get('/user-places', (req, res) => {
    res.json(places.filter((p) => p.owner === DEMO_USER._id));
});

app.get('/places/:id', (req, res) => {
    res.json(places.find((p) => p._id === req.params.id) || null);
});

app.put('/places', (req, res) => {
    const place = places.find((p) => p._id === req.body.id);
    if (!place) return res.status(404).json({ error: 'Place not found' });
    Object.assign(place, placeFields(req.body));
    res.json(place);
});

app.get('/places', (req, res) => res.json(places));

// ---- bookings --------------------------------------------------------------
app.post('/bookings', (req, res) => {
    const { place, checkIn, checkOut, numberOfGuests, name, phone, price } = req.body;
    const booking = {
        _id: randomUUID(),
        place,
        user: DEMO_USER._id,
        checkIn,
        checkOut,
        numberOfGuests,
        name,
        phone,
        price,
    };
    bookings.push(booking);
    res.json(booking);
});

app.get('/bookings', (req, res) => {
    res.json(
        bookings
            .filter((b) => b.user === DEMO_USER._id)
            .map((b) => ({ ...b, place: places.find((p) => p._id === b.place) || null }))
    );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Demo server (no DB, no login) listening on port ${PORT}`));
