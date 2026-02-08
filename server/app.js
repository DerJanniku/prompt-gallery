import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Serve static files from the frontend build
app.use(express.static(path.join(__dirname, '../dist')));


const SECRET_KEY = process.env.JWT_SECRET || 'dev-secret';

// Middleware to check Auth
const authenticateToken = (req, res, next) => {
    // Allow setup check public
    if (req.path === '/api/setup/status' || req.path === '/api/setup' || req.path === '/api/login') {
        return next();
    }

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.use(authenticateToken);

// Setup Routes
app.get('/api/setup/status', async (req, res) => {
    const adminExists = await prisma.user.findFirst({ where: { role: 'admin' } });
    res.json({ setupRequired: !adminExists });
});

app.post('/api/setup', async (req, res) => {
    const { username, password } = req.body;

    // Security Check: Only allow if no admin exists
    const adminExists = await prisma.user.findFirst({ where: { role: 'admin' } });
    if (adminExists) {
        return res.status(403).json({ error: 'Setup already completed' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            username,
            password: hashedPassword,
            role: 'admin'
        }
    });

    // Auto-login
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
    res.json({ success: true, token, user: { username: user.username, role: user.role } });
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await prisma.user.findUnique({ where: { username } });

    if (!user) return res.status(400).json({ error: 'User not found' });

    if (await bcrypt.compare(password, user.password)) {
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
        res.json({ success: true, token, user: { username: user.username, role: user.role } });
    } else {
        res.status(401).json({ error: 'Invalid password' });
    }
});

// Prompt Routes
app.get('/api/prompts', async (req, res) => {
    const { profile } = req.query;
    const prompts = await prisma.prompt.findMany({
        where: { profile: profile || 'personal' }
    });
    // Parse tags from string
    const formatted = prompts.map(p => ({
        ...p,
        tags: JSON.parse(p.tags || '[]')
    }));
    res.json(formatted);
});

app.post('/api/prompts', async (req, res) => {
    const { title, description, content, tags, filePath, profile, isFavorite } = req.body;

    // Upsert logic based on filePath (using it as a unique ID for compatibility)
    // If filePath is new/random, create. If exists, update.

    const stringTags = JSON.stringify(tags || []);
    const pProfile = profile || 'personal';

    const existing = await prisma.prompt.findUnique({
        where: { filePath }
    });

    let result;
    if (existing) {
        result = await prisma.prompt.update({
            where: { filePath },
            data: { title, description, content, tags: stringTags, profile: pProfile, isFavorite: !!isFavorite }
        });
    } else {
        result = await prisma.prompt.create({
            data: {
                title,
                description,
                content,
                tags: stringTags,
                filePath,
                profile: pProfile,
                isFavorite: !!isFavorite
            }
        });
    }
    res.json(result);
});

app.delete('/api/prompts/:id', async (req, res) => {
    const filePath = decodeURIComponent(req.params.id);
    try {
        await prisma.prompt.delete({
            where: { filePath }
        });
        res.json({ success: true });
    } catch (e) {
        console.error('Delete failed', e);
        res.status(500).json({ error: 'Failed to delete' });
    }
});

// Fallback to index.html for SPA
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
