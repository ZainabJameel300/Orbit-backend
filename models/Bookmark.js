const mongoose = require('mongoose');
const { Schema } = mongoose;

const bookmarkSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true
	},
	post: {
		type: Schema.Types.ObjectId,
		ref: 'Post',
		required: true
	}
}, {
	timestamps: true
});

bookmarkSchema.index({ user: 1, post: 1 }, { unique: true });

module.exports = mongoose.model('Bookmark', bookmarkSchema);