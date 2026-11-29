const Bookmark = require("../models/Bookmark");


async function createBookmark(req, res) {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        const existingBookmark = await Bookmark.findOne({user: userId,post: postId});

        if (existingBookmark) {return res.status(400).json({message: 'Post is already bookmarked'});}

        const newBookmark = await Bookmark.create({
            user: userId,
            post: postId
        });
       res.status(201).json(newBookmark)} 
       
       catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:err.message})
        }
        console.log(err)

        res.status(500).json({message:'Internal Server Error'})
    }
}


async function deleteBookmark(req, res) {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        const deletedBookmark = await Bookmark.findOneAndDelete({
            user: userId,
            post: postId
        });

        if (!deletedBookmark) {
            return res.status(404).json({ message: 'Bookmark not found' });
        }

        res.sendStatus(204)
    }

    catch(err){
        console.log(err)
        res.status(500).json({ message: 'Internal Server Error' });
    }
}


async function getUserBookmarks(req, res) {
    try {
        const userId = req.user._id;

        const bookmarks = await Bookmark.find({ user: userId })
            .populate({
                path: 'post',
                populate: {
                    path: 'author',
                    select: 'username fullName profilePhoto'
                }
            });

        res.status(200).json(bookmarks);
    }

    catch(err){
        console.log(err)
        res.status(500).json({message:'Internal Server Error'})
    }
}



module.exports = {
    createBookmark,
    deleteBookmark,
    getUserBookmarks
};
