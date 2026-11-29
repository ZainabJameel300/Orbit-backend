const mongoose = require('mongoose')
function validateObjectId(req,res,next){
if (!mongoose.Types.ObjectId.isValid(req.params.postId)) {
      return res.status(404).json({ message: "No post matching id provided" });
    }
next()
}

module.exports = validateObjectId