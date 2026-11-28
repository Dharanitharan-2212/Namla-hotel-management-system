
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads folder automatically
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer image upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// Access uploaded images
app.use("/uploads", express.static(uploadDir));

// Home route
app.get("/", (req, res) => {
    res.send("Hotel Management Backend Running!");
});

// Test PostgreSQL connection
app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "PostgreSQL Connected Successfully!",
            time: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database Connection Failed"
        });
    }
});

// GET all hotels
app.get("/api/hotels", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM hotels ORDER BY id DESC"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch hotels"
        });
    }
});

// POST - Add new hotel
app.post(
    "/api/hotels",
    upload.single("image"),
    async (req, res) => {
        try {
            const {
                title,
                description,
                latitude,
                longitude,
                price
            } = req.body;

            // Validation
            if (
                !title ||
                !price ||
                !Number.isFinite(Number(price)) ||
                Number(price) <= 0
            ) {
                return res.status(400).json({
                    message: "Title and valid price are required"
                });
            }

            const image = req.file
                ? `/uploads/${req.file.filename}`
                : null;

            const result = await pool.query(
                `INSERT INTO hotels
                (image, title, description, latitude, longitude, price)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *`,
                [
                    image,
                    title,
                    description || null,
                    latitude || null,
                    longitude || null,
                    Number(price)
                ]
            );

            res.status(201).json({
                message: "Hotel added successfully!",
                hotel: result.rows[0]
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Failed to add hotel",
                error: error.message
            });
        }
    }
);


 // PUT - Update existing hotel
app.put(
    "/api/hotels/:id",
    upload.single("image"),
    async (req, res) => {
        try {
            const { id } = req.params;

            const {
                title,
                description,
                latitude,
                longitude,
                price
            } = req.body;

            if (!title || !price || !Number.isFinite(Number(price)) || Number(price) <= 0) {
                return res.status(400).json({
                    message: "Title and valid price are required"
                });
            }

            const existingHotel = await pool.query(
                "SELECT * FROM hotels WHERE id = $1",
                [id]
            );

            if (existingHotel.rows.length === 0) {
                return res.status(404).json({
                    message: "Hotel not found"
                });
            }

            const oldHotel = existingHotel.rows[0];

            const image = req.file
                ? `/uploads/${req.file.filename}`
                : oldHotel.image;

            const result = await pool.query(
                `UPDATE hotels
                 SET image = $1,
                     title = $2,
                     description = $3,
                     latitude = $4,
                     longitude = $5,
                     price = $6
                 WHERE id = $7
                 RETURNING *`,
                [
                    image,
                    title,
                    description || null,
                    latitude || null,
                    longitude || null,
                    Number(price),
                    id
                ]
            );

            res.json({
                message: "Hotel updated successfully!",
                hotel: result.rows[0]
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Failed to update hotel",
                error: error.message
            });
        }
    }
);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
