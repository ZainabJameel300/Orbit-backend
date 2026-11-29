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
        const foundUser = await User.findById(req.params.userId)

        if (!foundUser) {
            return res.status(404).json({ message: 'User not Found' })
        }

        if (!foundUser._id.equals(req.user._id)) {
            return res.status(403).json({ message: 'You are not Able to change this Account' })
        }

        const updatedHoot = await Hoot.findByIdAndUpdate(req.params.hootId, {
            fullName: req.body.fullName,
            bio: req.body.bio,
            profileImage: req.body.profileImage,
            coverImage: req.body.coverImage,
            interests: req.body.interests,
        }, { returnDocument: 'after', runValidators: true })
        res.status(200).json(updatedHoot)

    } catch (err) {

    }
}


module.exports = { getProfiles }