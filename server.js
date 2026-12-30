
const http = require("http");
const fs = require("fs");
const path = require("path");
const db = require("./config/db");
require("dotenv").config();

const PORT = process.env.PORT || 3000;

// Public Folder
const publicPath = path.join(__dirname, "public");

// MIME Types
const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml"
};

// Send JSON Response
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

// Read Request Body
function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 1e6) {
                reject(new Error("Request body too large"));
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(new Error("Invalid JSON data"));
            }
        });

        req.on("error", reject);
    });
}

// Validate Lead Data
function validateLead(data) {
    return (
        data.client_name &&
        data.client_email &&
        data.client_phone &&
        data.lead_source &&
        ["New", "Contacted", "Converted"].includes(data.lead_status || "New")
    );
}

// =========================================
// Create HTTP Server
// =========================================

const server = http.createServer(async (req, res) => {

    // Enable CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    const parsedURL = new URL(req.url, `http://${req.headers.host}`);
    const pathname = decodeURIComponent(parsedURL.pathname);

   
    if (pathname === "/api/leads" && req.method === "GET") {

        db.query("SELECT * FROM leads ORDER BY id DESC", (error, results) => {

            if (error) {
                return sendJSON(res, 500, {
                    success: false,
                    message: "Unable to fetch leads"
                });
            }

            sendJSON(res, 200, {
                success: true,
                data: results
            });
        });

        return;
    }

   

    if (pathname.match(/^\/api\/leads\/\d+$/) && req.method === "GET") {

        const id = pathname.split("/").pop();

        db.query(
            "SELECT * FROM leads WHERE id = ?",
            [id],
            (error, results) => {

                if (error) {
                    return sendJSON(res, 500, {
                        success: false,
                        message: "Database error"
                    });
                }

                if (results.length === 0) {
                    return sendJSON(res, 404, {
                        success: false,
                        message: "Lead not found"
                    });
                }

                sendJSON(res, 200, {
                    success: true,
                    data: results[0]
                });
            }
        );

        return;
    }

  

    if (pathname === "/api/leads" && req.method === "POST") {

        try {
            const data = await getRequestBody(req);

            if (!validateLead(data)) {
                return sendJSON(res, 400, {
                    success: false,
                    message: "Please provide valid lead details"
                });
            }

            const sql = `
                INSERT INTO leads
                (
                    client_name,
                    client_email,
                    client_phone,
                    lead_source,
                    lead_status,
                    follow_up_date,
                    lead_notes
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            const values = [
                data.client_name,
                data.client_email,
                data.client_phone,
                data.lead_source,
                data.lead_status || "New",
                data.follow_up_date || null,
                data.lead_notes || ""
            ];

            db.query(sql, values, (error, result) => {

                if (error) {
                    return sendJSON(res, 500, {
                        success: false,
                        message: "Unable to add lead"
                    });
                }

                sendJSON(res, 201, {
                    success: true,
                    message: "Lead added successfully",
                    id: result.insertId
                });
            });

        } catch (error) {
            sendJSON(res, 400, {
                success: false,
                message: error.message
            });
        }

        return;
    }

   

    if (pathname.match(/^\/api\/leads\/\d+$/) && req.method === "PUT") {

        const id = pathname.split("/").pop();

        try {
            const data = await getRequestBody(req);

            if (!validateLead(data)) {
                return sendJSON(res, 400, {
                    success: false,
                    message: "Invalid lead details"
                });
            }

            const sql = `
                UPDATE leads
                SET
                    client_name = ?,
                    client_email = ?,
                    client_phone = ?,
                    lead_source = ?,
                    lead_status = ?,
                    follow_up_date = ?,
                    lead_notes = ?
                WHERE id = ?
            `;

            const values = [
                data.client_name,
                data.client_email,
                data.client_phone,
                data.lead_source,
                data.lead_status || "New",
                data.follow_up_date || null,
                data.lead_notes || "",
                id
            ];

            db.query(sql, values, (error, result) => {

                if (error) {
                    return sendJSON(res, 500, {
                        success: false,
                        message: "Unable to update lead"
                    });
                }

                if (result.affectedRows === 0) {
                    return sendJSON(res, 404, {
                        success: false,
                        message: "Lead not found"
                    });
                }

                sendJSON(res, 200, {
                    success: true,
                    message: "Lead updated successfully"
                });
            });

        } catch (error) {
            sendJSON(res, 400, {
                success: false,
                message: error.message
            });
        }

        return;
    }

    

    if (pathname.match(/^\/api\/leads\/\d+$/) && req.method === "DELETE") {

        const id = pathname.split("/").pop();

        db.query(
            "DELETE FROM leads WHERE id = ?",
            [id],
            (error, result) => {

                if (error) {
                    return sendJSON(res, 500, {
                        success: false,
                        message: "Unable to delete lead"
                    });
                }

                if (result.affectedRows === 0) {
                    return sendJSON(res, 404, {
                        success: false,
                        message: "Lead not found"
                    });
                }

                sendJSON(res, 200, {
                    success: true,
                    message: "Lead deleted successfully"
                });
            }
        );

        return;
    }

    

    let filePath = pathname === "/"
        ? path.join(publicPath, "index.html")
        : path.join(publicPath, pathname);

    filePath = path.resolve(filePath);

    if (!filePath.startsWith(publicPath + path.sep) &&
        filePath !== path.join(publicPath, "index.html")) {

        return sendJSON(res, 403, {
            success: false,
            message: "Access denied"
        });
    }

    fs.readFile(filePath, (error, content) => {

        if (error) {
            res.writeHead(404, {
                "Content-Type": "text/plain"
            });

            return res.end("404 - File Not Found");
        }

        const extension = path.extname(filePath);

        res.writeHead(200, {
            "Content-Type": mimeTypes[extension] || "application/octet-stream"
        });

        res.end(content);
    });

});



server.listen(PORT, () => {
    console.log(`ClientSphere Server running at http://localhost:${PORT}`);
});
