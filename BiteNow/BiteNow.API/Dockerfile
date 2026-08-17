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

# Install Kerberos libraries and create a compatibility symlink for libgssapi_krb5.so.2
RUN apt-get update && apt-get install -y libkrb5-3 && \
    ln -s /usr/lib/x86_64-linux-gnu/libgssapi_krb5.so.2 /usr/lib/libgssapi_krb5.so.2 || true && \
    rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["dotnet", "BiteNow.API.dll"]
