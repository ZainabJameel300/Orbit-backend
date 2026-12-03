const User = require("../models/User")
const Follow = require("../models/Following")
const cloudinary = require("../config/cloudinary")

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

        // Profile edits and interest onboarding save through this same endpoint.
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

async function uploadUserImage(req, res, imageField, folder) {
    try {
        const foundUser = await User.findById(req.params.userId)

        if (!foundUser) {
            return res.status(404).json({ message: 'User not Found' })
        }

        if (!foundUser._id.equals(req.user._id)) {
            return res.status(403).json({ message: 'You are not Able to change this Account' })
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please select an image file' })
        }

        const result = await cloudinary.uploader.upload(
            `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
            { folder }
        )

        foundUser[imageField] = result.secure_url
        await foundUser.save()

        return res.status(200).json(foundUser)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: `Unable to upload ${imageField === 'profileImage' ? 'profile' : 'cover'} image` })
    }
}

async function uploadProfileImage(req, res) {
    return uploadUserImage(req, res, 'profileImage', 'orbit/profiles')
}

async function uploadCoverImage(req, res) {
    return uploadUserImage(req, res, 'coverImage', 'orbit/covers')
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
    uploadProfileImage,
    uploadCoverImage,
    getProfilesById,
    createFollow,
    unFollow,
    getfollowing,
    getfollowers
}
