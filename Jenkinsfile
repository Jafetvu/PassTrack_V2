pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
    }

    stages {
        stage('Ambiente') {
            steps {
                script {
                    if (env.BRANCH_NAME == 'test') {
                        env.COMPOSE_PROJECT_NAME = 'passtrack-test'
                        env.ENV_SUFFIX = '-test'
                        env.ENV_HOST_BACKEND_PORT = '8091'
                        env.ENV_HOST_FRONTEND_PORT = '8092'
                        env.ENV_DB_NAME = 'passtrack_db_test'
                        env.ENV_FRONTEND_BASE_PATH = '/passtrack-test/'
                        env.ENV_FRONTEND_API_BASE_URL = '/passtrack-test-api'
                    } else {
                        env.COMPOSE_PROJECT_NAME = 'passtrack'
                        env.ENV_SUFFIX = ''
                    }
                    echo "Ambiente: ${env.COMPOSE_PROJECT_NAME}"
                }
            }
        }

        stage('Pruebas automatizadas') {
            steps {
                sh '''
                    docker run --rm \
                      -v "$PWD/PassTrack_backend:/src:ro" \
                      -v passtrack-m2-cache:/root/.m2 \
                      maven:3.9-eclipse-temurin-21 \
                      sh -c 'mkdir -p /work && tar -C /src --exclude=target --exclude=node_modules --exclude=dist -cf - . | tar -C /work -xf - && cd /work && mvn -B test'
                '''
                sh '''
                    docker run --rm \
                      -e VITE_BASE_PATH=/passtrack/ \
                      -e VITE_API_BASE_URL=/passtrack-api \
                      -v "$PWD/PassTrack_frontend:/src:ro" \
                      -v passtrack-npm-cache:/root/.npm \
                      node:20-alpine \
                      sh -c 'mkdir -p /work && tar -C /src --exclude=target --exclude=node_modules --exclude=dist -cf - . | tar -C /work -xf - && cd /work && npm ci && npm run lint && npm run build'
                '''
            }
        }

        stage('Detener servicios') {
            when {
                anyOf { branch 'prod'; branch 'test' }
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Deteniendo servicios...'
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" down --remove-orphans || true
                    '''
                }
            }
        }

        stage('Eliminar imagenes') {
            when {
                anyOf { branch 'prod'; branch 'test' }
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Eliminando imagenes anteriores de PassTrack...'
                        IMAGES=$(docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" config --images | grep "^passtrack-[a-z]*${ENV_SUFFIX}:" | sort -u)
                        for IMAGE in $IMAGES; do
                            echo "Eliminando imagen: $IMAGE"
                            docker rmi -f "$IMAGE" || true
                        done
                    '''
                }
            }
        }

        stage('Construir proyecto') {
            when {
                anyOf { branch 'prod'; branch 'test' }
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Construyendo nuevas imagenes...'
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" build --no-cache
                    '''
                }
            }
        }

        stage('Preparar base de datos (test)') {
            when {
                branch 'test'
            }
            steps {
                sh '''
                    echo 'Creando la base passtrack_db_test si no existe...'
                    echo "CREATE DATABASE IF NOT EXISTS passtrack_db_test; GRANT ALL PRIVILEGES ON passtrack_db_test.* TO 'passtrack_user'@'%';" | docker exec -i mysql-db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"'
                    docker exec -i mysql-db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" passtrack_db_test' < PassTrack_backend/src/main/resources/schema.sql
                '''
            }
        }

        stage('Levantar servicios') {
            when {
                anyOf { branch 'prod'; branch 'test' }
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Levantando contenedores...'
                        docker network inspect vante-net >/dev/null 2>&1 || docker network create vante-net
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" up -d
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline de PASSTRACK completado correctamente en la rama ${env.BRANCH_NAME}."
        }
        failure {
            echo "Pipeline de PASSTRACK fallido en la rama ${env.BRANCH_NAME}. Revisar la etapa que fallo en el registro de la ejecucion."
        }
        always {
            echo "Ejecucion ${env.BUILD_NUMBER} de PASSTRACK finalizada con resultado ${currentBuild.currentResult}."
        }
    }
}
