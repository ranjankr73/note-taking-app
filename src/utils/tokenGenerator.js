import jwt from 'jsonwebtoken';

const generateAccessToken = (name, email) => {
    try {
        const token = jwt.sign({ user: {name: name, email: email} }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: 60*60*1000 });
        return token;
    } catch (error) {
        console.log(error);
    }
}

const generateRefreshToken = (name, email) => {
    try {
        const token = jwt.sign({ user: {name: name, email: email} }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: 24*60*60*1000 });
        return token;
    } catch (error) {
        console.log(error);
    }
}

export { generateAccessToken, generateRefreshToken };