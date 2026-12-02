const mongoose = require('mongoose')
function validateObjectId(req,res,next){
const paramName = req.params.postId ? "postId" : "userId"
if (!mongoose.Types.ObjectId.isValid(req.params[paramName])) {
      const resource = paramName === "postId" ? "post" : "user"
      return res.status(404).json({ message: `No ${resource} matching id provided` });
    }
next()
}

module.exports = validateObjectId