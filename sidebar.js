function getRoomName(id) {
    return this.rooms.find(r => r.roomId === id)?.name || id;
}

function switchRoom(id) {
    this.roomId = id;
    this.messages = [];
    this.lastSyncToken = "";
    this.fetchMessages();
}

async function inviteUserToRoom() {
    if (!this.inviteUser.trim() || !this.roomId) return;

    await fetch(`https://matrix.org/_matrix/client/r0/rooms/${this.roomId}/invite`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${this.accessToken}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ user_id: this.inviteUser.trim() })
    });

    this.inviteUser = "";
}

async function joinRoom() {
    if (!this.joinRoomId.trim()) return;

    const res = await fetch(
        `https://matrix.org/_matrix/client/r0/join/${encodeURIComponent(this.joinRoomId.trim())}`,
        { method: "POST", headers: { "Authorization": `Bearer ${this.accessToken}` } }
    );

    const data = await res.json();
    if (data.room_id) {
        this.roomId = data.room_id;
        this.joinRoomId = "";
        this.messages = [];
        this.lastSyncToken = "";
        await this.fetchRoomsWithNames();
        this.fetchMessages();
    }
}
