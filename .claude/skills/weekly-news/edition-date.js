// Prints the edition date for a run: the coming Sunday in India (today if it is
// Sunday). Every run in the same Monday-Sunday week gets the same date, so a
// rerun updates that week's edition instead of creating another.
const today = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));
today.setUTCDate(today.getUTCDate() + ((7 - today.getUTCDay()) % 7));
console.log(today.toISOString().slice(0, 10));
