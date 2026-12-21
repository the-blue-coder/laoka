server {
    listen 80;
    server_name b.laoka.madainsight.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name b.laoka.madainsight.com;

    ssl_certificate /etc/letsencrypt/live/b.laoka.madainsight.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/b.laoka.madainsight.com/privkey.pem;

    client_max_body_size 20M;

    location / {
        proxy_pass http://localhost:8004;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
