import URL from "../models/url.js";
import { nanoid } from "nanoid";
import { urlSchema } from "../types.js";

export async function handleGenerateShortUrl(req, res,next) {
    const body = req.body;
    if (!body.url) return res.status(400).json({ error: "URL is required" })
    const parsed = urlSchema.safeParse(body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error });
    }
    const user = await URL.findOne({ redirectURL: body.url, createdby: req.user._id })
    if (user)
        return res.json({ id: user.shortID });
    let attempt = 0;     // Handling collisions 
    while (attempt < 5) {
        try {
            let Sid = nanoid(8);
            await URL.create({
                shortID: Sid,
                redirectURL: body.url,
                visitHistory: [],
                createdby: req.user._id,
            })
            return res.json({ id: Sid });
        }
        catch (err) {
            if (err.code === 11000) {
                attempt++;
                continue;
            }
            next(err);
        }
    }
    if (attempt == 5)
        next(err);
}

export async function handleRedirect(req, res, next) {
    try {
        const id = req.params.id;
        const entry = await URL.findOneAndUpdate(
        { shortID: id },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now()
                }
            }
        })
    if (!entry)
        return res.status(404).send("Short URL not found");
    res.redirect(entry.redirectURL);
    }
    catch (err) {
        next(err);
    }   
}

export async function handleGetAnalytics(req, res, next) {
    try {
        const id = req.params.id;
        const entry = await URL.findOne({ shortID: id });
        if (!entry)
            return res.status(404).send("Short URL not found");
        return res.json({ totalclicks: entry.visitHistory.length,
            visitHistory: entry.visitHistory
         });
    }
    catch (err) {
        next(err);
    }
}
/*
What is $push ?

$push is used to add a value into an array field in MongoDB.

Think of it like:

array.push(value)

But this happens directly inside MongoDB.

Example

Suppose document in MongoDB:

{
  shortId: "abc123",
  visitHistory: []
}

Now you run:

$push: {
   visitHistory: {
      timestamp: Date.now()
   }
}

After update:

{
  shortId: "abc123",
  visitHistory: [
     {
       timestamp: 17112839393
     }
  ]
}

So $push means:

👉 Add this value to array

Why $push starts with $ ?

MongoDB operators always start with $

Examples:

Operator	Meaning
$push	add to array
$set	update value
$inc	increment value
$pull	remove from array
$addToSet	push only if not exists

why so many curly {} ?


Great observation 👍
You're seeing many {} because MongoDB update syntax uses nested objects.

Let me break it step-by-step.

The Full Code
await url.findOneAndUpdate(
  { shortId: id },
  {
    $push: {
      visitHistory: {
        timestamp: Date.now()
      }
    }
  }
)

There are 3 levels of {} here.

Let's understand each one.

First {} → Filter Object
{ shortId: id }

This means:

👉 Find document where shortId = id

Example:

{ shortId: "abc123" }

This is like:

WHERE shortId = "abc123"
Second {} → Update Object
{
   $push: { ... }
}

This tells MongoDB:

👉 "How to update the document"

MongoDB always expects update instructions inside {}

Third {} → $push Object
$push: {
   visitHistory: { ... }
}

This means:

👉 Push into visitHistory array

Fourth {} → Actual Data to Push
visitHistory: {
   timestamp: Date.now()
}

This is the object being inserted

Visual Breakdown
findOneAndUpdate(
  { shortId: id },          // 1️⃣ Find condition

  {                         // 2️⃣ Update object
    $push: {                // 3️⃣ MongoDB operator
      visitHistory: {       // 4️⃣ Field to update
        timestamp: Date.now() // 5️⃣ Data
      }
    }
  }
)
*/
