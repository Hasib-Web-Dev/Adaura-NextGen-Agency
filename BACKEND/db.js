const fs = require('fs');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = 'adaura';
let mongoClient = null;
let mongoDb = null;

// Local JSON file paths for fallback
const LOCAL_DB_PATH = path.join(__dirname, 'data', 'db.json');
const STATIC_DIVISIONS_PATH = path.join(__dirname, 'data', 'division.json');
const STATIC_SERVICES_PATH = path.join(__dirname, 'data', 'services.json');
const STATIC_WAREHOUSES_PATH = path.join(__dirname, 'data', 'warehouses.json');
const STATIC_REVIEWS_PATH = path.join(__dirname, 'data', 'reviews.json');

// Memory cache for local database
let localDb = null;

function readJsonFile(filePath, defaultValue = []) {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error(`Error reading ${filePath}:`, e);
    }
    return defaultValue;
}

function writeJsonFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error(`Error writing ${filePath}:`, e);
    }
}

// Initialize local database structure
function initLocalDb() {
    if (!fs.existsSync(path.dirname(LOCAL_DB_PATH))) {
        fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    }

    const divisions = readJsonFile(STATIC_DIVISIONS_PATH);
    const services = readJsonFile(STATIC_SERVICES_PATH);
    const warehouses = readJsonFile(STATIC_WAREHOUSES_PATH);
    const initialReviews = readJsonFile(STATIC_REVIEWS_PATH);

    const defaultDb = {
        users: [
            {
                email: 'admin@adaura.com',
                name: 'System Admin',
                photoURL: 'https://randomuser.me/api/portraits/men/44.jpg',
                role: 'admin',
                contact: '01711122233',
                status: 'approved',
                earnings: 0
            },
            {
                email: 'rider@adaura.com',
                name: 'Speedy Rider',
                photoURL: 'https://randomuser.me/api/portraits/men/85.jpg',
                role: 'rider',
                contact: '01811122233',
                status: 'approved',
                earnings: 240,
                warehouse: 'Dhaka'
            },
            {
                email: 'user@adaura.com',
                name: 'Regular Customer',
                photoURL: 'https://randomuser.me/api/portraits/women/65.jpg',
                role: 'user',
                contact: '01911122233',
                status: 'approved',
                earnings: 0
            }
        ],
        parcels: [],
        tracking: [],
        payments: [],
        reviews: initialReviews,
        divisions: divisions,
        services: services,
        warehouses: warehouses
    };

    if (!fs.existsSync(LOCAL_DB_PATH)) {
        writeJsonFile(LOCAL_DB_PATH, defaultDb);
        localDb = defaultDb;
    } else {
        localDb = readJsonFile(LOCAL_DB_PATH, defaultDb);
        // Ensure static items exist
        if (!localDb.divisions || localDb.divisions.length === 0) localDb.divisions = divisions;
        if (!localDb.services || localDb.services.length === 0) localDb.services = services;
        if (!localDb.warehouses || localDb.warehouses.length === 0) localDb.warehouses = warehouses;
        if (!localDb.reviews || localDb.reviews.length === 0) localDb.reviews = initialReviews;
        writeJsonFile(LOCAL_DB_PATH, localDb);
    }
}

async function connectDb() {
    if (MONGODB_URI) {
        try {
            console.log('Connecting to MongoDB Atlas...');
            mongoClient = new MongoClient(MONGODB_URI);
            await mongoClient.connect();
            mongoDb = mongoClient.db(DB_NAME);
            console.log('MongoDB Connected successfully!');

            // Seed MongoDB collections if they are empty
            const divisionsColl = mongoDb.collection('divisions');
            const countDiv = await divisionsColl.countDocuments();
            if (countDiv === 0) {
                const divisions = readJsonFile(STATIC_DIVISIONS_PATH);
                const services = readJsonFile(STATIC_SERVICES_PATH);
                const warehouses = readJsonFile(STATIC_WAREHOUSES_PATH);
                const initialReviews = readJsonFile(STATIC_REVIEWS_PATH);

                await mongoDb.collection('divisions').insertMany(divisions.map(d => ({ name: d })));
                await mongoDb.collection('services').insertMany(services);
                await mongoDb.collection('warehouses').insertMany(warehouses);
                await mongoDb.collection('reviews').insertMany(initialReviews);
                
                // Seed default users
                await mongoDb.collection('users').insertMany([
                    {
                        email: 'admin@adaura.com',
                        name: 'System Admin',
                        photoURL: 'https://randomuser.me/api/portraits/men/44.jpg',
                        role: 'admin',
                        contact: '01711122233',
                        status: 'approved',
                        earnings: 0
                    },
                    {
                        email: 'rider@adaura.com',
                        name: 'Speedy Rider',
                        photoURL: 'https://randomuser.me/api/portraits/men/85.jpg',
                        role: 'rider',
                        contact: '01811122233',
                        status: 'approved',
                        earnings: 240,
                        warehouse: 'Dhaka'
                    },
                    {
                        email: 'user@adaura.com',
                        name: 'Regular Customer',
                        photoURL: 'https://randomuser.me/api/portraits/women/65.jpg',
                        role: 'user',
                        contact: '01911122233',
                        status: 'approved',
                        earnings: 0
                    }
                ]);
                console.log('Database successfully seeded with default resources.');
            }
            return { mode: 'mongodb' };
        } catch (e) {
            console.error('Failed to connect to MongoDB, falling back to local file database.', e);
        }
    }

    console.log('Using Local JSON File Database Fallback.');
    initLocalDb();
    return { mode: 'local' };
}

function syncLocalDb() {
    if (!mongoDb && fs.existsSync(LOCAL_DB_PATH)) {
        try {
            const data = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
            localDb = JSON.parse(data);
        } catch (e) {
            console.error('Error syncing local DB from file:', e);
        }
    }
}

// Helpers to get collections/arrays
async function queryCollection(name) {
    if (mongoDb) {
        return await mongoDb.collection(name).find({}).toArray();
    }
    syncLocalDb();
    return localDb[name] || [];
}

async function findOne(coll, query) {
    if (mongoDb) {
        // Handle id string to ObjectId conversion if needed
        if (query.id && typeof query.id === 'string') {
            try { query._id = new ObjectId(query.id); delete query.id; } catch(e){}
        } else if (query._id && typeof query._id === 'string') {
            try { query._id = new ObjectId(query._id); } catch(e){}
        }
        return await mongoDb.collection(coll).findOne(query);
    }
    syncLocalDb();
    return localDb[coll].find(item => {
        for (let key in query) {
            const val = query[key];
            if (key === '_id' || key === 'id') {
                if (item._id !== val && item.id !== val) return false;
            } else if (item[key] !== val) {
                return false;
            }
        }
        return true;
    });
}

async function insertOne(coll, doc) {
    if (mongoDb) {
        const result = await mongoDb.collection(coll).insertOne(doc);
        return { ...doc, _id: result.insertedId };
    }
    syncLocalDb();
    const newDoc = { _id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5), ...doc };
    localDb[coll].push(newDoc);
    writeJsonFile(LOCAL_DB_PATH, localDb);
    return newDoc;
}

async function updateMany(coll, query, update) {
    if (mongoDb) {
        return await mongoDb.collection(coll).updateMany(query, update);
    }
    syncLocalDb();
    let count = 0;
    localDb[coll] = localDb[coll].map(item => {
        let match = true;
        for (let key in query) {
            if (item[key] !== query[key]) {
                match = false;
                break;
            }
        }
        if (match) {
            count++;
            // Simple update handler ($set, $inc etc. parsed simply)
            const updated = { ...item };
            if (update.$set) {
                Object.assign(updated, update.$set);
            }
            if (update.$inc) {
                for (let k in update.$inc) {
                    updated[k] = (updated[k] || 0) + update.$inc[k];
                }
            }
            return updated;
        }
        return item;
    });
    
    writeJsonFile(LOCAL_DB_PATH, localDb);
    return { matchedCount: count, modifiedCount: count };
}

async function updateOne(coll, query, update) {
    if (mongoDb) {
        if (query.id && typeof query.id === 'string') {
            try { query._id = new ObjectId(query.id); delete query.id; } catch(e){}
        } else if (query._id && typeof query._id === 'string') {
            try { query._id = new ObjectId(query._id); } catch(e){}
        }
        return await mongoDb.collection(coll).updateOne(query, update);
    }
    syncLocalDb();
    let updatedOne = null;
    localDb[coll] = localDb[coll].map(item => {
        if (updatedOne) return item;
        let match = true;
        for (let key in query) {
            const val = query[key];
            if (key === '_id' || key === 'id') {
                if (item._id !== val && item.id !== val) match = false;
            } else if (item[key] !== val) {
                match = false;
            }
        }
        if (match) {
            const updated = { ...item };
            if (update.$set) {
                Object.assign(updated, update.$set);
            }
            if (update.$inc) {
                for (let k in update.$inc) {
                    updated[k] = (updated[k] || 0) + update.$inc[k];
                }
            }
            updatedOne = updated;
            return updated;
        }
        return item;
    });
    
    if (updatedOne) {
        writeJsonFile(LOCAL_DB_PATH, localDb);
        return { matchedCount: 1, modifiedCount: 1 };
    }
    return { matchedCount: 0, modifiedCount: 0 };
}

async function deleteOne(coll, query) {
    if (mongoDb) {
        if (query.id && typeof query.id === 'string') {
            try { query._id = new ObjectId(query.id); delete query.id; } catch(e){}
        } else if (query._id && typeof query._id === 'string') {
            try { query._id = new ObjectId(query._id); } catch(e){}
        }
        return await mongoDb.collection(coll).deleteOne(query);
    }
    syncLocalDb();
    const initialLen = localDb[coll].length;
    localDb[coll] = localDb[coll].filter(item => {
        let match = true;
        for (let key in query) {
            const val = query[key];
            if (key === '_id' || key === 'id') {
                if (item._id === val || item.id === val) return false;
            } else if (item[key] !== val) {
                match = false;
            }
        }
        return !match;
    });
    
    const deletedCount = initialLen - localDb[coll].length;
    if (deletedCount > 0) {
        writeJsonFile(LOCAL_DB_PATH, localDb);
    }
    return { deletedCount };
}

module.exports = {
    connectDb,
    queryCollection,
    findOne,
    insertOne,
    updateOne,
    updateMany,
    deleteOne
};
