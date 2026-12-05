FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ZHRPlanner.Api/ZHRPlanner.Api.csproj ZHRPlanner.Api/
RUN dotnet restore ZHRPlanner.Api/ZHRPlanner.Api.csproj
COPY ZHRPlanner.Api/ ZHRPlanner.Api/
RUN dotnet publish ZHRPlanner.Api/ZHRPlanner.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "ZHRPlanner.Api.dll"]
