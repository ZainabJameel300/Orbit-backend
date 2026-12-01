const User = require("../models/User")
const Follow = require("../models/Following")

async function getProfiles(req, res) {
    try {
        const allProfiles = await User.find()
        return res.status(200).json(allProfiles)
    } catch (err) {
        console.error(err)
    }
}

async function getProfilesById(req, res) {
    try {
        const foundUser = await User.findById(req.params.userId)
        return res.status(200).json(foundUser)
    } catch (err) {
        if (err.name === 'CastError' && err.path === '_id') {
            return res.status(400).json({ message: 'Invalid user ID' })
        }
        console.error(err)
        return res.status(500).json({ message: 'Unable to load profile' })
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

        const updatedUser = await User.findByIdAndUpdate(req.params.userId, {
            fullName: req.body.fullName,
            bio: req.body.bio,
            profileImage: req.body.profileImage,
            coverImage: req.body.coverImage,
            interests: req.body.interests,
        }, { new: true, runValidators: true })
        return res.status(200).json(updatedUser)

    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Unable to update profile' })
    }
}


async function createFollow(req, res) {
    try {
        if (String(req.user._id) === String(req.params.userId)) {
            return res.status(400).json({ message: 'You cannot follow yourself' })
        }

        const foundFollow = await Follow.findOne({ user: req.user._id, following: req.params.userId })

        if (foundFollow) {
            return res.status(409).json({ message: 'Already following user' })
        }

        const newFollow = await Follow.create({
            user: req.user._id,
            following: req.params.userId
        })
        return res.status(201).json(newFollow)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Unable to follow user' })
    }
}

async function unFollow(req, res) {
    try {
        const deletedFollow = await Follow.findOneAndDelete({
            user: req.user._id,
            following: req.params.userId
        })

        if (!deletedFollow) {
            return res.status(404).json({ message: 'Follow not Found' })
        }

        return res.status(200).json(deletedFollow)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Unable to unfollow user' })
    }
}

async function getfollowing(req, res) {
    try {
        const Following = await Follow.find({ user: req.params.userId }).populate('user').populate('following')
        return res.status(200).json(Following)
    } catch (err) {
        console.log(err)
    }
}

async function getfollowers(req, res) {
    try {
        const Following = await Follow.find({ following: req.params.userId }).populate('user').populate('following')
        return res.status(200).json(Following)
    } catch (err) {
        console.log(err)
    }
}



module.exports = {
    getProfiles,
    editPofile,
    getProfilesById,
    createFollow,
    unFollow,
    getfollowing,
    getfollowers
}
