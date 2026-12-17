import * as cdk from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as deployment from 'aws-cdk-lib/aws-s3-deployment';

const app = new cdk.App();
const account = process.env.CDK_DEFAULT_ACCOUNT;
const region = process.env.CDK_DEFAULT_REGION || 'ap-southeast-2';
const zoneId = app.node.tryGetContext('hostedZoneId');
if (!account || !zoneId) throw new Error('Set CDK_DEFAULT_ACCOUNT and pass -c hostedZoneId=<zone ID>');
const domain = 'going-dutch.apps.rahulg.dev';
const zoneName = 'apps.rahulg.dev';
const certStack = new cdk.Stack(app, 'GoingDutchWebCertificate', { env: { account, region: 'us-east-1' }, crossRegionReferences: true });
const certZone = route53.HostedZone.fromHostedZoneAttributes(certStack, 'Zone', { hostedZoneId: zoneId, zoneName });
const certificate = new acm.Certificate(certStack, 'Certificate', { domainName: domain, validation: acm.CertificateValidation.fromDns(certZone) });
const stack = new cdk.Stack(app, 'GoingDutchWeb', { env: { account, region }, crossRegionReferences: true });
const zone = route53.HostedZone.fromHostedZoneAttributes(stack, 'Zone', { hostedZoneId: zoneId, zoneName });
const bucket = new s3.Bucket(stack, 'SiteBucket', { blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL, enforceSSL: true });
const distribution = new cloudfront.Distribution(stack, 'Distribution', {
  defaultBehavior: { origin: origins.S3BucketOrigin.withOriginAccessControl(bucket), viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS },
  defaultRootObject: 'index.html', domainNames: [domain], certificate,
  errorResponses: [403, 404].map(httpStatus => ({ httpStatus, responseHttpStatus: 200, responsePagePath: '/index.html', ttl: cdk.Duration.seconds(0) })),
});
new route53.ARecord(stack, 'SiteAlias', { zone, recordName: 'going-dutch', target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(distribution)) });
new deployment.BucketDeployment(stack, 'DeploySite', { sources: [deployment.Source.asset('build')], destinationBucket: bucket, distribution, distributionPaths: ['/*'] });
new cdk.CfnOutput(stack, 'SiteUrl', { value: `https://${domain}` });
new cdk.CfnOutput(stack, 'DistributionId', { value: distribution.distributionId });

app.synth();
