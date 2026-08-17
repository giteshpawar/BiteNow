# Build Stage (.NET 10 SDK)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["BiteNow.API.csproj", "./"]
RUN dotnet restore "BiteNow.API.csproj"
COPY . .
RUN dotnet publish "BiteNow.API.csproj" -c Release -o /app/publish

# Runtime Stage (.NET 10 Runtime)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Install Kerberos runtime packages to satisfy Npgsql connection requirements
RUN apt-get update && apt-get install -y libgssapi-krb5 libkrb5-3 && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["dotnet", "BiteNow.API.dll"]
