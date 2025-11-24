const { app, BrowserWindow } = require("electron");
const path = require("path");
const express = require("express");
const http = require("http");

let mainWindow;
let server;

function createServer() {
    const exp = express();
    exp.use(express.static(path.join(__dirname)));
    server = http.createServer(exp);
    server.listen(3000);
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        autoHideMenuBar: true
    });

    mainWindow.loadURL("http://localhost:3000/index.html");
}

app.whenReady().then(() => {
    createServer();
    createWindow();
});

app.on("window-all-closed", () => {
    if (server) server.close();
    if (process.platform !== "darwin") app.quit();
});
