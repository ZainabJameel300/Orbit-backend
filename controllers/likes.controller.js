const Like = require("../models/Like");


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


module.exports = {
    createLike,
    deleteLike,
    getPostLikes
};
