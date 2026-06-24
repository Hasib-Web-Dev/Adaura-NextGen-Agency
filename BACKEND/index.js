const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'adaura-agency-super-secret-key';

app.use(cors());
app.use(express.json());

// Connect Database
db.connectDb().then(({ mode }) => {
    console.log(`Server DB initialized in mode: ${mode}`);
}).catch(err => {
    console.error('Error starting Database:', err);
});

// Middleware: Authenticate User
async function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access token required' });

    // Mock Authentication Bypass
    if (token.startsWith('mock-')) {
        const email = token.replace('mock-', '');
        const user = await db.findOne('users', { email });
        if (user) {
            req.user = user;
            return next();
        }
        // Fallback mock roles
        if (email === 'admin@adaura.com' || email === 'masrur@gmail.com') {
            req.user = { email, name: 'System Admin', role: 'admin' };
            return next();
        } else if (email === 'rider@adaura.com') {
            req.user = { email, name: 'Speedy Rider', role: 'rider' };
            return next();
        } else {
            req.user = { email, name: 'Regular Customer', role: 'user' };
            return next();
        }
    }

    // Verify JWT
    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token' });
        
        const user = await db.findOne('users', { email: decoded.email });
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        req.user = user;
        next();
    });
}

// Middleware: Admin role check
function requireAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Admin access required' });
    }
}

// ----------------------------------------------------
// Public & Authentication Endpoints
// ----------------------------------------------------

app.get('/', (req, res) => {
    res.send('AdAura Nextgen Agency Server is running perfectly!');
});

// Create/Sync User profile upon social login or registration
app.post('/api/auth/login', async (req, res) => {
    const { email, name, photoURL, role, contact } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    try {
        let user = await db.findOne('users', { email });
        if (user && email === 'masrur@gmail.com' && user.role !== 'admin') {
            user.role = 'admin';
            user.status = 'approved';
            await db.updateOne('users', { email }, { $set: { role: 'admin', status: 'approved' } });
        }
        if (!user) {
            const allUsers = await db.queryCollection('users');
            let assignedRole = role || (allUsers.length === 0 ? 'admin' : 'user');
            
            // Force masrur@gmail.com as admin
            if (email === 'masrur@gmail.com') {
                assignedRole = 'admin';
            }
            
            user = await db.insertOne('users', {
                email,
                name: name || 'AdAura User',
                photoURL: photoURL || 'https://i.ibb.co.com/logo.png',
                role: assignedRole,
                contact: contact || '',
                status: assignedRole === 'rider' ? 'pending' : 'approved',
                earnings: 0
            });
        }
        
        // Generate Token
        const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Mock Auth endpoint for local testing bypass
app.post('/api/auth/mock-login', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Mock email is required' });

    try {
        let user = await db.findOne('users', { email });
        if (user && email === 'masrur@gmail.com' && user.role !== 'admin') {
            user.role = 'admin';
            user.status = 'approved';
            await db.updateOne('users', { email }, { $set: { role: 'admin', status: 'approved' } });
        }
        if (!user) {
            let role = 'user';
            let status = 'approved';
            if (email.includes('admin') || email === 'masrur@gmail.com') {
                role = 'admin';
                status = 'approved';
            } else if (email.includes('rider')) {
                role = 'rider';
                status = 'approved';
            }
            user = await db.insertOne('users', {
                email,
                name: role === 'admin' ? 'Mock Admin' : role === 'rider' ? 'Mock Rider' : 'Mock User',
                photoURL: role === 'admin' 
                    ? 'https://randomuser.me/api/portraits/men/44.jpg' 
                    : role === 'rider' 
                        ? 'https://randomuser.me/api/portraits/men/85.jpg' 
                        : 'https://randomuser.me/api/portraits/women/65.jpg',
                role,
                contact: '01888999999',
                status,
                earnings: role === 'rider' ? 100 : 0
            });
        }
        const token = `mock-${user.email}`;
        res.json({ token, user });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ----------------------------------------------------
// Static Resources
// ----------------------------------------------------

app.get('/api/divisions', async (req, res) => {
    const list = await db.queryCollection('divisions');
    res.json(list.map(d => typeof d === 'string' ? d : d.name || d));
});

app.get('/api/warehouses', async (req, res) => {
    const list = await db.queryCollection('warehouses');
    res.json(list);
});

app.get('/api/services', async (req, res) => {
    const list = await db.queryCollection('services');
    res.json(list);
});

// ----------------------------------------------------
// Users Endpoints
// ----------------------------------------------------

// Get all users (Admin only)
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { search, role } = req.query;
        let users = await db.queryCollection('users');
        const payments = await db.queryCollection('payments');
        const parcels = await db.queryCollection('parcels');

        // Attach totalPaid and completedDeliveries calculations
        users = users.map(u => {
            const userPayments = payments.filter(p => p.user_email === u.email);
            const totalPaid = userPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
            
            let completedDeliveries = 0;
            if (u.role === 'rider') {
                completedDeliveries = parcels.filter(p => 
                    (p.pickupRider === u.email || p.deliveryRider === u.email) && 
                    (p.status === 'delivered' || p.status === 'task-completed')
                ).length;
            }

            return { ...u, totalPaid, completedDeliveries };
        });

        if (search) {
            const query = search.toLowerCase();
            users = users.filter(u => u.email.toLowerCase().includes(query) || (u.name && u.name.toLowerCase().includes(query)));
        }

        if (role) {
            users = users.filter(u => u.role === role);
        }

        res.json(users);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get user profile details
app.get('/api/users/:email', authenticateToken, async (req, res) => {
    try {
        const user = await db.findOne('users', { email: req.params.email });
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Update user details
app.put('/api/users/:email', authenticateToken, async (req, res) => {
    const { name, photoURL, contact, warehouse } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (photoURL !== undefined) updates.photoURL = photoURL;
    if (contact !== undefined) updates.contact = contact;
    if (warehouse !== undefined) updates.warehouse = warehouse;
    
    try {
        const result = await db.updateOne('users', 
            { email: req.params.email }, 
            { $set: updates }
        );
        res.json({ success: true, message: 'Profile updated' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Change user role (Admin only)
app.patch('/api/users/:email/role', authenticateToken, requireAdmin, async (req, res) => {
    const { role } = req.body;
    try {
        const result = await db.updateOne('users', 
            { email: req.params.email }, 
            { $set: { role, status: role === 'rider' ? 'pending' : 'approved' } }
        );
        res.json({ success: true, message: `Role updated to ${role}` });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Approve/Reject Rider (Admin only)
app.patch('/api/users/:email/status', authenticateToken, requireAdmin, async (req, res) => {
    const { status } = req.body; // approved / rejected / pending
    try {
        const result = await db.updateOne('users', 
            { email: req.params.email }, 
            { $set: { status, role: status === 'approved' ? 'rider' : 'user' } }
        );
        res.json({ success: true, message: `Rider status updated to ${status}` });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Delete user (Admin only)
app.delete('/api/users/:email', authenticateToken, requireAdmin, async (req, res) => {
    if (req.params.email === req.user.email) {
        return res.status(400).json({ error: 'You cannot delete your own admin account!' });
    }
    try {
        const result = await db.deleteOne('users', { email: req.params.email });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ----------------------------------------------------
// Parcels Endpoints
// ----------------------------------------------------

// Submit new parcel
app.post('/api/parcels', authenticateToken, async (req, res) => {
    const parcelData = req.body;
    try {
        const newParcel = await db.insertOne('parcels', {
            ...parcelData,
            status: 'unpaid',
            creation_date: new Date().toISOString(),
            pickupRider: '',
            deliveryRider: '',
            tracking_no: ''
        });

        // Add first log in tracking
        await db.insertOne('tracking', {
            parcel_id: newParcel._id || newParcel.id,
            status: 'unpaid',
            message: 'Parcel request created in system.',
            date: new Date().toISOString()
        });

        res.status(201).json(newParcel);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get all parcels (Admin only)
app.get('/api/parcels', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { tracking_no } = req.query;
        let list = await db.queryCollection('parcels');

        if (tracking_no) {
            list = list.filter(p => p.tracking_no === tracking_no);
        }

        res.json(list);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get parcels sent by user
app.get('/api/parcels/sender/:email', authenticateToken, async (req, res) => {
    try {
        const { phone } = req.query;
        let list = await db.queryCollection('parcels');
        list = list.filter(p => p.senderEmail === req.params.email);

        if (phone) {
            list = list.filter(p => p.receiverContact.includes(phone) || p.senderContact.includes(phone));
        }

        res.json(list);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get parcels assigned to Rider (either as pickup or delivery rider)
app.get('/api/parcels/rider/:email', authenticateToken, async (req, res) => {
    try {
        let list = await db.queryCollection('parcels');
        list = list.filter(p => p.pickupRider === req.params.email || p.deliveryRider === req.params.email);
        res.json(list);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get all available unassigned parcels (Rider or Admin)
app.get('/api/parcels/available', authenticateToken, async (req, res) => {
    try {
        const list = await db.queryCollection('parcels');
        // Available pickups: status === 'paid' && !pickupRider
        // Available deliveries: status === 'shipped' && !deliveryRider
        const available = list.filter(p => 
            (p.status === 'paid' && !p.pickupRider) || 
            (p.status === 'shipped' && !p.deliveryRider)
        );
        res.json(available);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Accept parcel delivery/pickup request (Rider only)
app.patch('/api/parcels/:id/accept', authenticateToken, async (req, res) => {
    if (req.user.role !== 'rider') {
        return res.status(403).json({ error: 'Only riders can accept requests' });
    }
    const { type } = req.body; // 'pickup' or 'delivery'
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });

        if (type === 'pickup') {
            if (parcel.status !== 'paid' || parcel.pickupRider) {
                return res.status(400).json({ error: 'Pickup request already accepted or unavailable' });
            }
            await db.updateOne('parcels', { id: req.params.id }, {
                $set: { pickupRider: req.user.email, status: 'ready-to-pickup' }
            });
            await db.insertOne('tracking', {
                parcel_id: req.params.id,
                status: 'ready-to-pickup',
                message: `Accepted by pickup rider: ${req.user.name}.`,
                date: new Date().toISOString()
            });
        } else if (type === 'delivery') {
            if (parcel.status !== 'shipped' || parcel.deliveryRider) {
                return res.status(400).json({ error: 'Delivery request already accepted or unavailable' });
            }
            await db.updateOne('parcels', { id: req.params.id }, {
                $set: { deliveryRider: req.user.email, status: 'ready-for-delivery' }
            });
            await db.insertOne('tracking', {
                parcel_id: req.params.id,
                status: 'ready-for-delivery',
                message: `Accepted by delivery rider: ${req.user.name}.`,
                date: new Date().toISOString()
            });
        } else {
            return res.status(400).json({ error: 'Invalid acceptance type' });
        }

        res.json({ success: true, message: 'Request accepted successfully' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get parcel details
app.get('/api/parcels/:id', authenticateToken, async (req, res) => {
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });
        
        // Fetch tracking info
        const trackingList = await db.queryCollection('tracking');
        const tracking = trackingList.filter(t => t.parcel_id === req.params.id);

        res.json({ parcel, tracking });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Delete unpaid parcel
app.delete('/api/parcels/:id', authenticateToken, async (req, res) => {
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });
        if (parcel.status !== 'unpaid') return res.status(400).json({ error: 'Cannot delete paid parcels' });

        await db.deleteOne('parcels', { id: req.params.id });
        // Clean up tracking docs
        await db.updateMany('tracking', { parcel_id: req.params.id }, { $set: { deleted: true } });

        res.json({ success: true, message: 'Parcel deleted successfully' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Process Card Payment Mockup
app.post('/api/parcels/:id/pay', authenticateToken, async (req, res) => {
    const { cardName, transactionId } = req.body;
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });

        const tracking_no = Math.floor(100000 + Math.random() * 900000).toString();
        const txId = transactionId || 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase();

        // Update parcel status
        await db.updateOne('parcels', { id: req.params.id }, {
            $set: { status: 'paid', tracking_no }
        });

        // Insert payment log
        await db.insertOne('payments', {
            parcel_id: req.params.id,
            user_email: req.user.email,
            amount: parcel.cost,
            transaction_id: txId,
            cardName: cardName || 'Credit Card',
            date: new Date().toISOString()
        });

        // Insert tracking log
        await db.insertOne('tracking', {
            parcel_id: req.params.id,
            status: 'paid',
            message: `Payment received. Tracking ID generated: ${tracking_no}.`,
            date: new Date().toISOString()
        });

        res.json({ success: true, tracking_no, transactionId: txId });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Assign Rider to Parcel (Admin Only)
app.patch('/api/parcels/:id/assign', authenticateToken, requireAdmin, async (req, res) => {
    const { riderEmail, type } = req.body; // type: 'pickup' or 'delivery'
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });

        const rider = await db.findOne('users', { email: riderEmail });
        if (!rider) return res.status(404).json({ error: 'Rider not found' });

        if (type === 'pickup') {
            await db.updateOne('parcels', { id: req.params.id }, {
                $set: { pickupRider: riderEmail, status: 'ready-to-pickup' }
            });
            await db.insertOne('tracking', {
                parcel_id: req.params.id,
                status: 'ready-to-pickup',
                message: `Assigned pickup rider: ${rider.name}.`,
                date: new Date().toISOString()
            });
        } else {
            await db.updateOne('parcels', { id: req.params.id }, {
                $set: { deliveryRider: riderEmail, status: 'ready-for-delivery' }
            });
            await db.insertOne('tracking', {
                parcel_id: req.params.id,
                status: 'ready-for-delivery',
                message: `Assigned delivery rider: ${rider.name}.`,
                date: new Date().toISOString()
            });
        }

        res.json({ success: true, message: `Rider assigned for ${type}` });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Update status of parcel (Admin or Rider)
app.patch('/api/parcels/:id/status', authenticateToken, async (req, res) => {
    const { status, confirmTrackingNo } = req.body;
    try {
        const parcel = await db.findOne('parcels', { id: req.params.id });
        if (!parcel) return res.status(404).json({ error: 'Parcel not found' });

        // If rider is confirming pickup or delivery, we require tracking number matching
        if (confirmTrackingNo) {
            if (parcel.tracking_no !== confirmTrackingNo) {
                return res.status(400).json({ error: 'Tracking number mismatch. Verification failed.' });
            }
        }

        let message = `Parcel status updated to ${status}.`;
        
        // Set state messages based on status
        if (status === 'in-transit') {
            message = 'Rider picked up the parcel. It is now in transit.';
            // Add +30 earning to pickup rider, check to prevent double credit
            if (parcel.status !== 'in-transit' && parcel.status !== 'task-completed' && parcel.status !== 'delivered') {
                const riderEmail = (req.user && req.user.role === 'rider') ? req.user.email : parcel.pickupRider;
                if (riderEmail) {
                    await db.updateOne('users', { email: riderEmail }, { $inc: { earnings: 30 } });
                }
            }
        } else if (status === 'reached-service-center') {
            message = 'Parcel reached origin district service warehouse.';
        } else if (status === 'shipped') {
            message = 'Parcel shipped out from warehouse to destination district.';
        } else if (status === 'delivered' || status === 'task-completed') {
            message = 'Parcel delivered successfully! Delivery Completed.';
            // Add +30 earning to delivery rider, check to prevent double credit
            if (parcel.status !== 'task-completed' && parcel.status !== 'delivered') {
                const riderEmail = (req.user && req.user.role === 'rider') ? req.user.email : (parcel.deliveryRider || parcel.pickupRider);
                if (riderEmail) {
                    await db.updateOne('users', { email: riderEmail }, { $inc: { earnings: 30 } });
                }
            }
        }

        const targetStatus = (status === 'delivered' || status === 'task-completed') ? 'delivered' : status;
        await db.updateOne('parcels', { id: req.params.id }, { $set: { status: targetStatus } });
        await db.insertOne('tracking', {
            parcel_id: req.params.id,
            status: targetStatus,
            message,
            date: new Date().toISOString()
        });

        res.json({ success: true, status });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ----------------------------------------------------
// Dashboard & Statistics Endpoints
// ----------------------------------------------------

// User Stats
app.get('/api/stats/user/:email', authenticateToken, async (req, res) => {
    try {
        const parcels = await db.queryCollection('parcels');
        const userParcels = parcels.filter(p => p.senderEmail === req.params.email);

        const stats = {
            unpaid: userParcels.filter(p => p.status === 'unpaid').length,
            paid: userParcels.filter(p => p.status === 'paid').length,
            readyToPickup: userParcels.filter(p => p.status === 'ready-to-pickup').length,
            inTransit: userParcels.filter(p => p.status === 'in-transit').length,
            reachedWarehouse: userParcels.filter(p => p.status === 'reached-service-center').length,
            shipped: userParcels.filter(p => p.status === 'shipped').length,
            readyForDelivery: userParcels.filter(p => p.status === 'ready-for-delivery').length,
            delivered: userParcels.filter(p => p.status === 'delivered' || p.status === 'task-completed').length,
            total: userParcels.length
        };

        res.json({ stats });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Admin Stats
app.get('/api/stats/admin', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await db.queryCollection('users');
        const parcels = await db.queryCollection('parcels');
        const payments = await db.queryCollection('payments');

        const customersCount = users.filter(u => u.role === 'user').length;
        const ridersCount = users.filter(u => u.role === 'rider').length;
        const deliveredCount = parcels.filter(p => p.status === 'delivered' || p.status === 'task-completed').length;
        const totalEarnings = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        
        // Group parcels by service center for charts
        const centersData = {};
        parcels.forEach(p => {
            const center = p.senderServiceCenter || 'Unassigned';
            centersData[center] = (centersData[center] || 0) + 1;
        });

        const chartData = Object.keys(centersData).map(name => ({
            name,
            parcels: centersData[name]
        }));

        res.json({
            customersCount,
            ridersCount,
            deliveredCount,
            totalEarnings,
            chartData,
            recentPayments: payments.slice(-5).reverse()
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Rider Stats
app.get('/api/stats/rider/:email', authenticateToken, async (req, res) => {
    try {
        const parcels = await db.queryCollection('parcels');
        const rider = await db.findOne('users', { email: req.params.email });
        if (!rider) return res.status(404).json({ error: 'Rider not found' });

        const toPickUp = parcels.filter(p => p.pickupRider === req.params.email && p.status === 'ready-to-pickup').length;
        const toDeliver = parcels.filter(p => p.deliveryRider === req.params.email && p.status === 'ready-for-delivery').length;
        const completed = parcels.filter(p => (p.pickupRider === req.params.email || p.deliveryRider === req.params.email) && (p.status === 'delivered' || p.status === 'task-completed')).length;

        res.json({
            earnings: rider.earnings || 0,
            toPickUp,
            toDeliver,
            completed
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ----------------------------------------------------
// Reviews Endpoints
// ----------------------------------------------------

app.post('/api/reviews', authenticateToken, async (req, res) => {
    const { parcel_id, ratings, review, delivery_email, pick_up_email } = req.body;
    try {
        const newReview = await db.insertOne('reviews', {
            user_email: req.user.email,
            userName: req.user.name,
            user_photoURL: req.user.photoURL || 'https://i.ibb.co.com/logo.png',
            ratings: Number(ratings),
            review,
            parcel_id,
            delivery_email: delivery_email || '',
            pick_up_email: pick_up_email || '',
            date: new Date().toISOString()
        });
        res.status(201).json(newReview);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/reviews', async (req, res) => {
    const list = await db.queryCollection('reviews');
    res.json(list);
});

app.get('/api/reviews/rider/:email', async (req, res) => {
    try {
        const list = await db.queryCollection('reviews');
        const riderReviews = list.filter(r => r.delivery_email === req.params.email || r.pick_up_email === req.params.email);
        res.json(riderReviews);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get user's payment history
app.get('/api/payments/history/:email', authenticateToken, async (req, res) => {
    try {
        const payments = await db.queryCollection('payments');
        const userPayments = payments.filter(p => p.user_email === req.params.email);
        
        // Add parcel details
        const parcels = await db.queryCollection('parcels');
        const enhanced = userPayments.map(pay => {
            const parcel = parcels.find(p => p._id === pay.parcel_id || p.id === pay.parcel_id);
            return {
                ...pay,
                parcelName: parcel ? parcel.title : 'General Parcel'
            };
        });

        res.json(enhanced);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`AdAura Nextgen Agency Server running on port ${PORT}`);
});
