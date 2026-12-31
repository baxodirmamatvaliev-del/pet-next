# PetNest frontend deployment

## Required build variables

- `NEXT_PUBLIC_API_URL` 
- `NEXT_PUBLIC_API_GRAPHQL_URL`
- `NEXT_PUBLIC_API_SOCKET_URL`

All three values must use the public HTTPS backend domain.

For Google sign-in and signup, pass the public web client ID at build time. It must match the backend's `GOOGLE_CLIENT_ID`. Register the frontend origin in Google Cloud under Authorized JavaScript origins and in the backend's `CLIENT_URLS`. Keep `GOOGLE_CLIENT_SECRET` on the backend.

## Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.your-domain.com \
  --build-arg NEXT_PUBLIC_API_GRAPHQL_URL=https://api.your-domain.com/graphql \
  --build-arg NEXT_PUBLIC_API_SOCKET_URL=https://api.your-domain.com \
  --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID="$NEXT_PUBLIC_GOOGLE_CLIENT_ID" \
  -t pet-next .

docker run --name pet-next -p 3000:3000 pet-next
```

Check the application at `http://localhost:3000`.
