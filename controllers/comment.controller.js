const Post = require("../models/Post");
const Comment = require("../models/Comment")


async function createComment(req,res){
    try{
        const{text} = req.body
        const createdComment = await Comment.create({
            text:text,
            post:req.params.postId,
            author: req.user._id,
        })
        res.status(201).json(createdComment)
    }
    catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:err.message})
        }
        console.log(err)

        res.status(500).json({message:'Internal Server Error'})
    }
}

async function getPostComments(req, res) {
    try {
        const foundPost = await Post.findById(req.params.postId);

        if (!foundPost) {
            return res.status(404).json({
                message: 'Post Not Found'
            });
        }
        const postComments = await Comment.find({
            post: req.params.postId
        })
        .populate('author');

        res.status(200).json(postComments);

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
}


async function deleteComment(req,res){
   try{
     const foundComment = await Comment.findById(req.params.commentId)
     if(!foundComment){
        return res.status(404).json({message: 'Comment Not Found'})
     }
      if(!foundComment.author.equals(req.user._id)){
        return res.status(403).json({message: 'You are not able to delete this Comment'})
      }
     const oneComment = await Comment.findByIdAndDelete(req.params.commentId)
     res.sendStatus(204)
    }
    catch(err){
        console.log(err)
    }
}

async function getMyComments(req,res){
    try{
      const myComments = await Comment.find({author:req.user._id}).populate('author')
      .populate({
    path: 'post',
    populate: [
        { path: 'author' },
        { path: 'interest' }
    ]
})
      res.status(200).json(myComments)
    }
    catch(err){
        console.log(err)
        res.status(500).json({message:'Internal Server Error'})
    }
}

module.exports = {
createComment,
getPostComments,
deleteComment,
getMyComments
};

