
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {

        stage('1 - Checkout') {
            steps {
                checkout scm
            }
        }

        stage('2 - Setup') {
            steps {
                script {
                    // Unique container name for each Jenkins job and build
                    def safeJobName = (env.JOB_NAME ?: 'task-manager')
                        .replaceAll('[^a-zA-Z0-9_.-]', '-')

                    env.CI_CONTAINER_NAME =
                        "task-manager-${safeJobName}-${env.BUILD_NUMBER}"

                    // Different host port for each Jenkins job
                    def jobHash = Math.abs(
                        (env.JOB_NAME ?: 'task-manager').hashCode() % 20000
                    )

                    env.CI_PORT = "${30000 + jobHash}"

                    echo "Container: ${env.CI_CONTAINER_NAME}"
                    echo "Application port: ${env.CI_PORT}"
                    echo "Branch: ${env.BRANCH_NAME}"
                    echo "Pull Request: ${env.CHANGE_ID ?: 'N/A'}"
                }

                bat 'node --version'
                bat 'npm --version'
                bat 'docker --version'
                bat 'npm ci'
                bat 'if not exist artifacts mkdir artifacts'
            }
        }

        stage('3 - Parallel Builds') {
            parallel {

                stage('Build Node 22') {
                    steps {
                        bat 'docker build --build-arg NODE_VERSION=22 -t task-manager:ci-node22 .'
                    }
                }

                stage('Build Node 24') {
                    steps {
                        bat 'docker build --build-arg NODE_VERSION=24 -t task-manager:ci-node24 .'
                    }
                }
            }
        }

        stage('4 - Run Docker') {
            steps {
                script {
                    bat(
                        returnStatus: true,
                        script: 'docker rm -f %CI_CONTAINER_NAME% 2>NUL'
                    )

                    bat '''
                        docker run -d --name %CI_CONTAINER_NAME% -p %CI_PORT%:3000 task-manager:ci-node22
                    '''

                    echo 'Checking Docker containers...'

                    bat(
                        returnStatus: true,
                        script: 'docker ps -a'
                    )

                    echo 'Checking application logs...'

                    bat(
                        returnStatus: true,
                        script: 'docker logs %CI_CONTAINER_NAME%'
                    )
                }
            }
        }

        stage('5 - Smoke Test') {
            steps {
                bat 'powershell -NoProfile -Command "Start-Sleep -Seconds 10"'

                script {
                    def result = bat(
                        returnStatus: true,
                        script: 'set PORT=%CI_PORT% && npm test > artifacts\\smoke-test.txt 2>&1'
                    )

                    bat(
                        returnStatus: true,
                        script: 'type artifacts\\smoke-test.txt'
                    )

                    if (result != 0) {
                        echo 'Smoke Test FAILED. Collecting diagnostics...'

                        bat(
                            returnStatus: true,
                            script: 'docker ps -a'
                        )

                        bat(
                            returnStatus: true,
                            script: 'docker logs %CI_CONTAINER_NAME%'
                        )

                        error('SMOKE TEST FAILED')
                    }

                    echo 'SMOKE TEST: PASSED'
                }
            }
        }

        stage('6 - Archive Artifacts') {
            steps {
                script {
                    writeFile(
                        file: 'artifacts/pipeline-report.txt',
                        text: """Task Manager CI/CD Pipeline
Build: ${env.BUILD_NUMBER}
Job: ${env.JOB_NAME}
Branch: ${env.BRANCH_NAME ?: 'N/A'}
Pull Request: ${env.CHANGE_ID ?: 'N/A'}
Tag: ${env.TAG_NAME ?: 'N/A'}
Docker Image: task-manager:ci-node22
Container: ${env.CI_CONTAINER_NAME}
Port: ${env.CI_PORT}
Result: PASSED
"""
                    )
                }

                archiveArtifacts(
                    artifacts: 'artifacts/**',
                    fingerprint: true
                )
            }
        }

        stage('7 - Cleanup') {
            steps {
                script {
                    bat(
                        returnStatus: true,
                        script: 'docker rm -f %CI_CONTAINER_NAME% 2>NUL'
                    )

                    echo 'Docker cleanup completed.'
                }
            }
        }
    }

    post {
        always {
            script {
                if (env.CI_CONTAINER_NAME) {
                    bat(
                        returnStatus: true,
                        script: 'docker rm -f %CI_CONTAINER_NAME% 2>NUL'
                    )
                }

                archiveArtifacts(
                    artifacts: 'artifacts/**',
                    allowEmptyArchive: true,
                    fingerprint: true
                )
            }
        }

        success {
            echo 'CI/CD PIPELINE: PASSED'
        }

        failure {
            echo 'CI/CD PIPELINE: FAILED'
        }
    }
}
