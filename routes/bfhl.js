const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const EMAIL = () => process.env.OFFICIAL_EMAIL;

function success(data) {
    return { is_success: true, official_email: EMAIL(), data };
}

function fail(message) {
    return { is_success: false, official_email: EMAIL(), error: message };
}


function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
        [a, b] = [b, a % b];
    }
    return a;
}

function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs(a * b) / gcd(a, b);
}

function isPrime(n) {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(n); i += 2) {
        if (n % i === 0) return false;
    }
    return true;
}

function fibonacciSeries(n) {
    if (n <= 0) return [];
    const series = [0];
    if (n === 1) return series;
    series.push(1);
    for (let i = 2; i < n; i++) {
        series.push(series[i - 1] + series[i - 2]);
    }
    return series;
}


function isInteger(v) {
    return typeof v === "number" && Number.isFinite(v) && Number.isInteger(v);
}

function isIntegerArray(v) {
    return Array.isArray(v) && v.length > 0 && v.every(isInteger);
}


const ALLOWED_KEYS = new Set(["fibonacci", "prime", "lcm", "hcf", "AI"]);


router.post("/bfhl", async (req, res) => {
    try {
        const body = req.body;

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return res.status(400).json(fail("Request body must be a JSON object."));
        }

        const keys = Object.keys(body).filter((k) => ALLOWED_KEYS.has(k));

        if (keys.length === 0) {
            return res
                .status(400)
                .json(
                    fail(
                        "Request must contain exactly one key: fibonacci, prime, lcm, hcf, or AI."
                    )
                );
        }

        if (keys.length > 1) {
            return res
                .status(400)
                .json(fail("Request must contain exactly one functional key."));
        }

        const key = keys[0];
        const value = body[key];

        if (key === "fibonacci") {
            if (!isInteger(value) || value < 0) {
                return res
                    .status(400)
                    .json(fail("'fibonacci' must be a non-negative integer."));
            }
            return res.status(200).json(success(fibonacciSeries(value)));
        }

        if (key === "prime") {
            if (!isIntegerArray(value)) {
                return res
                    .status(400)
                    .json(fail("'prime' must be a non-empty array of integers."));
            }
            return res.status(200).json(success(value.filter(isPrime)));
        }

        if (key === "lcm") {
            if (!isIntegerArray(value) || value.length < 2) {
                return res
                    .status(400)
                    .json(
                        fail("'lcm' must be an array of at least 2 integers.")
                    );
            }
            const result = value.reduce((acc, cur) => lcm(acc, cur));
            return res.status(200).json(success(result));
        }

        if (key === "hcf") {
            if (!isIntegerArray(value) || value.length < 2) {
                return res
                    .status(400)
                    .json(
                        fail("'hcf' must be an array of at least 2 integers.")
                    );
            }
            const result = value.reduce((acc, cur) => gcd(acc, cur));
            return res.status(200).json(success(result));
        }

        if (key === "AI") {
            if (typeof value !== "string" || value.trim().length === 0) {
                return res
                    .status(400)
                    .json(fail("'AI' must be a non-empty string."));
            }

            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                return res
                    .status(500)
                    .json(fail("AI service is not configured on the server."));
            }

            try {
                const genAI = new GoogleGenerativeAI(apiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

                const prompt = `Answer the following question in exactly ONE word. Do not include any punctuation, explanation, or extra words. Just one single word.\n\nQuestion: ${value}`;

                const result = await model.generateContent(prompt);
                const response = result.response;
                const text = response.text().trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "");

                return res.status(200).json(success(text));
            } catch (aiErr) {
                console.error("Gemini API error:", aiErr.message);
                return res
                    .status(500)
                    .json(fail("AI service encountered an error."));
            }
        }
    } catch (err) {
        console.error("POST /bfhl error:", err);
        return res.status(500).json(fail("Internal server error."));
    }
});


router.get("/health", (_req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: EMAIL(),
    });
});

module.exports = router;
