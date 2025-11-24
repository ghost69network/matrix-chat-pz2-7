async function login() {
    if (!this.username.trim() || !this.password.trim()) return;

    const res = await fetch("https://matrix.org/_matrix/client/r0/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            type: "m.login.password",
            user: this.username.trim(),
            password: this.password.trim()
        })
    });

    const data = await res.json();
    if (data.access_token) {
        this.accessToken = data.access_token;
        this.userId = data.user_id;
        await this.fetchRoomsWithNames();
        this.fetchMessages();
    }
}
