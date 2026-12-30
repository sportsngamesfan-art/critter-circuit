const JT=await JoltRuntime.default()
const settingsJ=new JT.JoltSettings()
settingsJ.mMaxWorkerThreads=0
settingsJ.mMaxBodies=128
const pairs=new JT.ObjectLayerPairFilterTable(1)
const layers=new JT.BroadPhaseLayerInterfaceTable(1,1)
const movingLayer=new JT.BroadPhaseLayer(0)
layers.MapObjectToBroadPhaseLayer(0,movingLayer)
settingsJ.mObjectLayerPairFilter=pairs
settingsJ.mBroadPhaseLayerInterface=layers
settingsJ.mObjectVsBroadPhaseLayerFilter=new JT.ObjectVsBroadPhaseLayerFilterTable(layers,1,pairs,1)
const dynamics=new JT.JoltInterface(settingsJ)
JT.destroy(settingsJ)
const systemJ=dynamics.GetPhysicsSystem(),bodies=systemJ.GetBodyInterface()
const linearJ=new JT.Vec3(0,-24,0),pointJ=new JT.RVec3(0,0,0),rotationJ=new JT.Quat(0,0,0,1)
systemJ.SetGravity(linearJ)
function vecJ(obj,temp=linearJ){temp.Set(obj.x,obj.y,obj.z);return temp}
function readJ(vec){return new sC(vec.GetX(),vec.GetY(),vec.GetZ())}
let kartBody,kartId
function buildChassis(mass){
 if(kartBody){bodies.RemoveBody(kartId);bodies.DestroyBody(kartId)}
 const shapeJ=new JT.BoxShape(new JT.Vec3(.5,.25,.84),.04)
 const spec=new JT.BodyCreationSettings(shapeJ,pointJ,rotationJ,JT.EMotionType_Dynamic,0)
 spec.mAllowSleeping=false
 spec.mOverrideMassProperties=JT.EOverrideMassProperties_CalculateInertia
 spec.mMassPropertiesOverride.mMass=mass
 kartBody=bodies.CreateBody(spec);kartId=kartBody.GetID()
 bodies.AddBody(kartId,JT.EActivation_Activate)
 JT.destroy(spec)
}
buildChassis(92)
const P={
 translation:()=>readJ(kartBody.GetPosition()),
 linvel:()=>readJ(kartBody.GetLinearVelocity()),
 angvel:()=>readJ(kartBody.GetAngularVelocity()),
 rotation:()=>{const r=kartBody.GetRotation();return {x:r.GetX(),y:r.GetY(),z:r.GetZ(),w:r.GetW()}},
 setRotation:r=>{rotationJ.Set(r.x,r.y,r.z,r.w);bodies.SetRotation(kartId,rotationJ,JT.EActivation_Activate)},
 setTranslation:p=>bodies.SetPosition(kartId,vecJ(p,pointJ),JT.EActivation_Activate),
 setLinvel:d=>kartBody.SetLinearVelocity(vecJ(d)),
 setAngvel:d=>kartBody.SetAngularVelocity(vecJ(d)),
 applyImpulse:d=>kartBody.AddImpulse(vecJ(d)),
 applyImpulseAtPoint:(d,p)=>kartBody.AddImpulse(vecJ(d),vecJ(p,pointJ)),
 setLinearDamping:d=>kartBody.GetMotionProperties().SetLinearDamping(d)
}
