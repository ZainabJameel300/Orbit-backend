const User = require("../models/User")

async function getProfiles(req, res) {
    try {
        const allProfiles = await User.find()
        return res.status(200).json(allProfiles)
    } catch (err) {
        console.error(err)
    }
}

async function editPofile(req, res) {
    try {

    }catch(err){
        
    }
}


module.exports = { getProfiles }