const Post = require("../models/Post");

async function createPost(req,res){
    try{
        const{content,interest,image} = req.body
        const createdPost = await Post.create({
            content:content
        })
        console.log(req.user)
        res.status(201).json(createdEntry)
    }
    catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:err.message})
        }
        console.log(err)

        res.status(500).json({message:'Internal Server Error'})
    }
}