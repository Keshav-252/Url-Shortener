import mongoose from "mongoose";

const urlSchema = new mongoose.Schema({
    redirectURL: { type: String, required: true },
    shortID: { type: String, required: true, unique: true },
    createdby: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    visitHistory: [{timestamp: { type:Number}}]
    }, 
    { timestamps: true })

export default mongoose.model('Url', urlSchema);

/*
🎯 What unique: true actually does

👉 unique: true creates a unique index in MongoDB
👉 That means MongoDB will NOT allow duplicate shortID

🚨 If someone inserts same shortID

Example:

User 1 inserts:

shortID: "abc123"

Then User 2 tries:

shortID: "abc123"

👉 MongoDB will throw duplicate key error

Error looks like:

E11000 duplicate key error collection: urls 
index: shortID_1 dup key: { shortID: "abc123" }
🧠 What happens in your application

If you don't handle error:

Server crashes OR
API returns 500 error

So you must handle it properly.
*/

