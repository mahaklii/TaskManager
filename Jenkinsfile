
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
                    def safeJobName = (env.JOB_NAME ?: 'task-manager')
                        .replaceAll('[^a-zA-Z0-9_.-]', '-')

                    env.CI_CONTAINER_NAME =
                        "task-manager-${safeJobName}-${env.BUILD_NUMBER}"

                    def jobHash = Math.abs(
                        (env.JOB_NAME ?: 'task-manager').hashCode() % 20000
                    )

                    env.CI_PORT = "${30000 + jobHash}"

                    // Detect version tags
                    def tagCandidate = env.TAG_NAME ?: env.BRANCH_NAME

                    if (tagCandidate ==~ /^v\d+\.\d+\.\d+$/) {
                        env.RELEASE_VERSION = tagCandidate
                        env.DOCKER_IMAGE_NODE22 =
                            "task-manager:${tagCandidate}"
                        env.DOCKER_IMAGE_NODE24 =
                            "task-manager:${tagCandidate}-node24"

                        echo "VERSIONED BUILD: ${tagCandidate}"
                    } else {
                        env.RELEASE_VERSION = 'N/A'
                        env.DOCKER_IMAGE_NODE22 = 'task-manager:ci-node22'
                        env.DOCKER_IMAGE_NODE24 = 'task-manager:ci-node24'

                        echo 'STANDARD CI BUILD'
                    }

                    echo "Container: ${env.CI_CONTAINER_NAME}"
                    echo "Port: ${env.CI_PORT}"
                    echo "Branch: ${env.BRANCH_NAME}"
                    echo "PR: ${env.CHANGE_ID ?: 'N/A'}"
                    echo "Release: ${env.RELEASE_VERSION}"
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
                        script {
                            bat "docker build --build-arg NODE_VERSION=22 -t ${env.DOCKER_IMAGE_NODE22} ."
                        }
                    }
                }

                stage('Build Node 24') {
                    steps {
                        script {
                            bat "docker build --build-arg NODE_VERSION=24 -t ${env.DOCKER_IMAGE_NODE24} ."
                        }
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

                    bat "docker run -d --name %CI_CONTAINER_NAME% -p %CI_PORT%:3000 ${env.DOCKER_IMAGE_NODE22}"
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
                        echo 'Tests failed. Collecting container logs...'

                        bat(
                            returnStatus: true,
                            script: 'docker logs %CI_CONTAINER_NAME%'
                        )

                        error('TESTS FAILED')
                    }

                    echo 'ALL TESTS: PASSED'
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
Release Version: ${env.RELEASE_VERSION}
Node 22 Image: ${env.DOCKER_IMAGE_NODE22}
Node 24 Image: ${env.DOCKER_IMAGE_NODE24}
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
                echo 'Cleanup will be performed in the post section.'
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
// Pull Request pipeline validation test
