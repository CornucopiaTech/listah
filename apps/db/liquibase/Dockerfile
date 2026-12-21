FROM --platform=$BUILDPLATFORM  liquibase/liquibase:5.0  AS build

# Copy the rest of the application source code and build the binary
COPY ./changelog/ /liquibase/changelog/

RUN curl -L -o  /liquibase/lib/postgresql-42.7.14.jar https://jdbc.postgresql.org/download/postgresql-42.7.14.jar



FROM --platform=${TARGETPLATFORM} liquibase/liquibase:5.0 AS production

COPY --from=build /liquibase/lib/postgresql-42.7.14.jar /liquibase/lib/postgresql-42.7.14.jar
COPY --from=build /liquibase/changelog/ /liquibase/changelog/


ENV LIQUIBASE_COMMAND_CHANGELOG_FILE=changelog.yaml
ENV LIQUIBASE_LOG_LEVEL=INFO
ENV LIQUIBASE_COMMAND_DRIVER=org.postgresql.Driver
ENV LIQUIBASE_CLASSPATH=/liquibase/lib/postgresql-42.7.14.jar


# Set the entry point to run the application
CMD ["liquibase", "update"]
