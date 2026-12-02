const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");
const Comment = require("../models/Comment");


async function createLike(req, res) {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        const existingLike = await Like.findOne({ user: userId, post: postId });

        if (existingLike) {
            return res.status(400).json({ message: 'Post is already liked' });
        }

        const newLike = await Like.create({
            user: userId,
            post: postId
        });

        res.status(201).json(newLike);
    }

    catch(err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        console.log(err);

        res.status(500).json({ message: 'Internal Server Error' });
    }
}


async function deleteLike(req, res) {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        const deletedLike = await Like.findOneAndDelete({
            user: userId,
            post: postId
        });

        if (!deletedLike) {
            return res.status(404).json({ message: 'Like not found' });
        }

        res.sendStatus(204);
    }

    catch(err) {
        console.log(err);

        res.status(500).json({ message: 'Internal Server Error' });
    }
}


async function getPostLikes(req, res) {
    try {
        const postId = req.params.postId;

        const likes = await Like.find({ post: postId })
            .populate('user', 'username fullName profilePhoto');

        res.status(200).json(likes);
    }

    catch(err) {
        console.log(err);

        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getUserLikes(req, res) {
    try {
        const likes = await Like.find({ user: req.params.userId })
            .sort({ _id: -1 })
            .populate({
                path: 'post',
                populate: [
                    { path: 'author', select: 'username fullName profileImage' },
                    { path: 'interest' }
                ]
            });

        const likesWithPostCounts = await Promise.all(
            likes.map(async (like) => {
                if (!like.post) return like;

                const [likesCount, commentsCount, bookmarksCount] = await Promise.all([
                    Like.countDocuments({ post: like.post._id }),
                    Comment.countDocuments({ post: like.post._id }),
                    Bookmark.countDocuments({ post: like.post._id })
                ]);

                return {
                    ...like.toObject(),
                    post: {
                        ...like.post.toObject(),
                        likesCount,
                        commentsCount,
                        bookmarksCount
                    }
                };
            })
        );

        res.status(200).json(likesWithPostCounts);
    }

    catch(err) {
        console.log(err);

        res.status(500).json({ message: 'Internal Server Error' });
    }
}


module.exports = {
    createLike,
    deleteLike,
    getPostLikes,
    getUserLikes
};
