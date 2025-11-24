async function sendMessage() {
    if (!this.newMessage.trim() || !this.roomId) return;

    const msg = this.newMessage.trim();
    this.newMessage = "";

    const res = await fetch(
        `https://matrix.org/_matrix/client/r0/rooms/${this.roomId}/send/m.room.message`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ msgtype: "m.text", body: msg })
        }
    );

    const data = await res.json();
    if (data.event_id) {
        this.messages.push({ id: data.event_id, body: msg, sender: this.userId });
    }
}

async function fetchMessages() {
    if (!this.accessToken || !this.roomId) return;

    const url = this.lastSyncToken
        ? `https://matrix.org/_matrix/client/r0/sync?since=${this.lastSyncToken}&timeout=30000`
        : `https://matrix.org/_matrix/client/r0/sync?timeout=30000`;

    const res = await fetch(url, { headers: { "Authorization": `Bearer ${this.accessToken}` } });
    const data = await res.json();

    if (!data.next_batch) return;
    this.lastSyncToken = data.next_batch;

    const joined = data.rooms?.join?.[this.roomId];
    if (!joined) return;

    for (const event of joined.timeline?.events || []) {
        if (event.type === "m.room.message" &&
            !this.messages.find(m => m.id === event.event_id)) {
            this.messages.push({
                id: event.event_id,
                body: event.content.body,
                sender: event.sender
            });
        }
    }
}

async function createRoom() {
    if (!this.newRoomName.trim()) return;

    const res = await fetch("https://matrix.org/_matrix/client/r0/createRoom", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${this.accessToken}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: this.newRoomName.trim(), preset: "public_chat" })
    });

    const data = await res.json();
    if (data.room_id) {
        this.newRoomName = "";
        this.roomId = data.room_id;
        await this.fetchRoomsWithNames();
    }
}

async function fetchRoomsWithNames() {
    const res = await fetch("https://matrix.org/_matrix/client/r0/joined_rooms", {
        headers: { "Authorization": `Bearer ${this.accessToken}` }
    });

    const data = await res.json();
    this.rooms = [];

    for (const id of data.joined_rooms) {
        const r = await fetch(
            `https://matrix.org/_matrix/client/r0/rooms/${id}/state/m.room.name`,
            { headers: { "Authorization": `Bearer ${this.accessToken}` } }
        );
        const nameData = await r.json();
        this.rooms.push({ roomId: id, name: nameData.name || id });
    }
}
