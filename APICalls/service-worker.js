// service-worker.js

self.addEventListener("push", function(event) {
    let title = "Train Update";
    let body = "There's an important update regarding your train.";
    let icon = "notification_icon.png"; // You can add an icon for the notification
    let url = "/";  // URL to open when the notification is clicked

    if (event.data) {
        const data = event.data.json();
        title = data.title || title;
        body = data.body || body;
        url = data.url || url;
    }

    const options = {
        body: body,
        icon: icon,
        badge: icon,
        data: { url: url },
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener("notificationclick", function(event) {
    event.notification.close();
    const url = event.notification.data.url;
    event.waitUntil(clients.openWindow(url));
});
