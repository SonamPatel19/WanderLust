const listing = require("../models/listing.js");
const Review=require("../models/review.js");

module.exports.createReview=async (req, res) => {
    let listing = await Listing.findById(req.params.id);

    let newReview = new Review(req.body.review);
     newReview.author = req.user._id;
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success","New Review Created!");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.destroyReview=async (req, res) => {
    let { id, reviewId } = req.params;

    const listing = await Listing.findById(id);
    const review = await Review.findById(reviewId);

    if (!listing || !review) {
        throw new ExpressError(404, "Listing or Review Not Found!");
    }

    listing.reviews.pull(review);
    await review.deleteOne();
    await listing.save();
    req.flash("success","Review Deleted!");
    res.redirect(`/listings/${listing._id}`);
};