import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

const server = http.createServer((req, res) => {
    fs.readFile("./public/index.html", (err, data) => {
        if (err) {
            res.writeHead(500)
            res.end("Server error")
            return
        }
        res.writeHead(200, { "Content-Type": "text/html" })
        res.end(data)
    })
})

const wss = new WebSocketServer({ server }) //creates a WebSocket server

wss.on("connection", (socket, req) => {  // socket → represents the WebSocket connection
    const username = new URL(req.url, "http://localhost")
        .searchParams
        .get("username")

    const message = JSON.stringify({
        "type": "system",
        "text": `${username} joined`
    })

    wss.clients.forEach(client => {
        client.send(message)

    });



    socket.on("message", (data) => {
        const { username, text } = JSON.parse(data)

        const message = JSON.stringify({
            type: 'chat',
            username,
            text,
        });
         wss.clients.forEach(client => {
        client.send(message)

    });


    })

    socket.on("close", ()=>{
         const message = JSON.stringify({
        type: "system",
        text: `${username} left`,
    });

    wss.clients.forEach((client) => {
        client.send(message);
    });

    })
})


server.listen(PORT,()=>{
    console.log("Chat server running at http://localhost:3001")
})