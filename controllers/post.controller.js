const Post = require("../models/Post");
const Interest = require("../models/Interest");
const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");
const Comment = require("../models/Comment");
const User = require("../models/User")
const Following = require("../models/Following")
const cloudinary = require('../config/cloudinary')


//Posts Functions 

async function createPost(req, res) {
    try {
        const { content, interest } = req.body;

        let image = "";

        if (req.file) {
            const result = await cloudinary.uploader.upload(
                `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
                {
                    folder: "orbit/posts"
                }
            );

            image = result.secure_url;
        }

        const createdPost = await Post.create({
            content: content,
            author: req.user._id,
            interest: interest,
            image: image,
        });

        res.status(201).json(createdPost);
    }
    catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }

        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getAllPosts(req, res) {
    try {
        const filter = {}
        if(req.query.content) filter.content ={ $regex: req.query.content, $options: "i"}
        const allPosts = await Post.find(filter)
            .populate('interest')
            .populate('author')
            .sort({ createdAt: -1 });

        const postsWithCounts = [];

        for (const onePost of allPosts) {

            const likesCount = await Like.countDocuments({
                post: onePost._id
            });

            const commentsCount = await Comment.countDocuments({
                post: onePost._id
            });

            const bookmarksCount = await Bookmark.countDocuments({
                post: onePost._id
            });

            postsWithCounts.push({
                ...onePost.toObject(),
                likesCount,
                commentsCount,
                bookmarksCount
            });
        }

        res.status(200).json(postsWithCounts);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getForYouPosts(req, res) {
    try {
        const filter = {}
        if(req.query.content) filter.content ={ $regex: req.query.content, $options: "i"}
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // The For You feed matches posts against the user's saved topic IDs.
        filter.interest = { $in: user.interests };

        const allPosts = await Post.find(filter)
            .populate('interest')
            .populate('author')
            .sort({ createdAt: -1 });

        const postsWithCounts = [];

        for (const onePost of allPosts) {

            const likesCount = await Like.countDocuments({
                post: onePost._id
            });

            const commentsCount = await Comment.countDocuments({
                post: onePost._id
            });

            const bookmarksCount = await Bookmark.countDocuments({
                post: onePost._id
            });

            postsWithCounts.push({
                ...onePost.toObject(),
                likesCount,
                commentsCount,
                bookmarksCount
            });
        }

        res.status(200).json(postsWithCounts);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getFollowingsPosts(req, res) {
    try {
        const filter = {}
        if(req.query.content) filter.content ={ $regex: req.query.content, $options: "i"}
        const followings = await Following.find({
            user: req.user._id
        });

        const followingIds = followings.map(
            (oneFollowing) => oneFollowing.following
        );

        filter.author = { $in: followingIds };

        const allPosts = await Post.find(filter)
            .populate('interest')
            .populate('author')
            .sort({ createdAt: -1 });

        const postsWithCounts = [];

        for (const onePost of allPosts) {

            const likesCount = await Like.countDocuments({
                post: onePost._id
            });

            const commentsCount = await Comment.countDocuments({
                post: onePost._id
            });

            const bookmarksCount = await Bookmark.countDocuments({
                post: onePost._id
            });

            postsWithCounts.push({
                ...onePost.toObject(),
                likesCount,
                commentsCount,
                bookmarksCount
            });
        }

        res.status(200).json(postsWithCounts);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getPostsByAuthor(authorId) {
    const userPosts = await Post.find({
        author: authorId
    })
        .populate('interest')
        .populate('author')
        .sort({ createdAt: -1 });

    return Promise.all(
        userPosts.map(async (onePost) => {

            const likesCount = await Like.countDocuments({
                post: onePost._id
            });

            const commentsCount = await Comment.countDocuments({
                post: onePost._id
            });

            const bookmarksCount = await Bookmark.countDocuments({
                post: onePost._id
            });

            return {
                ...onePost.toObject(),
                likesCount,
                commentsCount,
                bookmarksCount
            };
        })
    );
}

async function getMyPosts(req, res) {
    try {
        const postsWithCounts = await getPostsByAuthor(req.user._id);
        res.status(200).json(postsWithCounts);
    }
    catch(err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getPostsByUserId(req, res) {
    try {
        const postsWithCounts = await getPostsByAuthor(req.params.userId);
        res.status(200).json(postsWithCounts);
    }
    catch(err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function getPostById(req, res) {
    try {
        const foundPost = await Post.findById(req.params.postId)
            .populate('author')
            .populate('interest');

        if (!foundPost) {
            return res.status(404).json({ message: 'Post Not Found' });
        }

        const likesCount = await Like.countDocuments({
            post: foundPost._id
        });

        const commentsCount = await Comment.countDocuments({
            post: foundPost._id
        });

        const bookmarksCount = await Bookmark.countDocuments({
            post: foundPost._id
        });

        const postWithCounts = {
            ...foundPost.toObject(),
            likesCount,
            commentsCount,
            bookmarksCount
        };

        res.status(200).json(postWithCounts);
    }

    catch(err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function editPost(req, res) {
    try {
        const foundPost = await Post.findById(req.params.postId);

        if (!foundPost) {
            return res.status(404).json({ message: 'Post Not Found' });
        }

        if (String(foundPost.author) !== String(req.user._id)) {
            return res.status(403).json({
                message: 'You are not allowed to modify this post'
            });
        }

        const { content, interest } = req.body;

        let image = foundPost.image;

        if (req.file) {
            const result = await cloudinary.uploader.upload(
                `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
                {
                    folder: "orbit/posts"
                }
            );

            image = result.secure_url;
        }

        const updatedPost = await Post.findByIdAndUpdate(
            req.params.postId,
            {
                content: content,
                interest: interest,
                image: image,
            },
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedPost);
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

async function deletePost(req,res){
    try{
     const foundPost = await Post.findById(req.params.postId)
     if(!foundPost){
        return res.status(403).json({message: 'Post Not Found'})
     }
      if(String(foundPost.author) !== String(req.user._id)){
        return res.status(403).json({message: 'You are not allowed to delete this posts'})
      }
     const onePost = await Post.findByIdAndDelete(req.params.postId)
     res.sendStatus(204)
    }
    catch(err){
        console.log(err)
        res.status(500).json({ message: 'Internal Server Error' });
    }
}


//Intrests Functions

async function createIntrest(req,res){
    try{
        const{name} = req.body
        const createdIntrest = await Interest.create({
            name:name
        })
        res.status(201).json(createdIntrest)
    }
    catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:err.message})
        }
        console.log(err)

        res.status(500).json({message:'Internal Server Error'})
    }
}

async function getAllIntrests(req,res){
    try{
      const allIntrests = await Interest.find()
      res.status(200).json(allIntrests)
    }
    catch(err){
        console.log(err)
        res.status(500).json({message:'Internal Server Error'})
    }
}

module.exports = {
createPost,
getAllPosts,
getForYouPosts,
getFollowingsPosts,
getMyPosts,
getPostsByUserId,
getPostById,
editPost,
deletePost,


createIntrest,
getAllIntrests
};